"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp } from "@/lib/auth/session";
import { getSlots } from "@/lib/availability";
import { clinicToUtc, isDateKey } from "@/lib/time";
import { makeReference, normalizePhone } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

const phoneSchema = z
  .string()
  .trim()
  .min(8)
  .max(20)
  .regex(/^[+\d\s().-]+$/);

// ───────────────────────── Contact form ─────────────────────────

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema.optional().or(z.literal("")),
  email: z.email().max(150).optional().or(z.literal("")),
  subject: z.string().trim().max(150).optional(),
  body: z.string().trim().min(5).max(3000),
  locale: z.enum(["fr", "ar", "en"]).default("fr"),
});

export type ContactState = { ok?: boolean; error?: string } | null;

export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  if (form.get("website")) return { ok: true }; // honeypot
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "invalid" };
  if (!parsed.data.phone && !parsed.data.email) return { error: "invalid" };

  const ip = await clientIp();
  if (ip) {
    const recent = await db.contactMessage.count({ where: { ip, createdAt: { gt: new Date(Date.now() - 15 * 60_000) } } });
    if (recent >= 4) return { error: "rate" };
  }
  await db.contactMessage.create({
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone ? normalizePhone(parsed.data.phone) : null,
      email: parsed.data.email || null,
      subject: parsed.data.subject || null,
      body: parsed.data.body,
      locale: parsed.data.locale,
      ip,
    },
  });
  return { ok: true };
}

// ───────────────────────── Online booking ─────────────────────────

const bookingSchema = z.object({
  serviceId: z.string().max(40).nullable(),
  date: z.string().refine(isDateKey),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  phone: phoneSchema,
  email: z.email().max(150).optional().or(z.literal("")),
  note: z.string().trim().max(1000).optional(),
  locale: z.enum(["fr", "ar", "en"]),
  consent: z.literal(true),
  website: z.string().max(0).optional(), // honeypot
});

export type BookingInput = z.input<typeof bookingSchema>;
export type BookingResult =
  | { ok: true; reference: string; startsAt: string; endsAt: string }
  | { ok: false; error: "invalid" | "slotTaken" | "tooMany" | "disabled" };

export async function submitBooking(input: BookingInput): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const d = parsed.data;

  const service = d.serviceId ? await db.service.findFirst({ where: { id: d.serviceId, published: true, bookable: true } }) : null;
  if (d.serviceId && !service) return { ok: false, error: "invalid" };
  const duration = service?.durationMin ?? 30;

  const settings = await db.settings.findUnique({ where: { id: 1 } });
  if (settings && !settings.bookingEnabled) return { ok: false, error: "disabled" };

  const phone = normalizePhone(d.phone);
  const pending = await db.appointment.count({
    where: { status: "PENDING", startsAt: { gt: new Date() }, patient: { phone } },
  });
  if (pending >= 2) return { ok: false, error: "tooMany" };

  const startsAt = clinicToUtc(d.date, d.time);
  const step = settings?.slotMinutes ?? 30;
  const endsAt = new Date(startsAt.getTime() + Math.max(step, Math.ceil(duration / step) * step) * 60_000);

  const result = await db.$transaction(
    async (tx) => {
      // Re-check availability inside the transaction to avoid double booking.
      const slots = await getSlots(d.date, duration);
      const slot = slots.find((s) => s.time === d.time);
      if (!slot?.available) return null;
      const overlapping = await tx.appointment.count({
        where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
      });
      if (overlapping >= (settings?.slotCapacity ?? 1)) return null;

      let patient = await tx.patient.findFirst({ where: { phone }, orderBy: { createdAt: "asc" } });
      if (!patient) {
        patient = await tx.patient.create({
          data: { firstName: d.firstName, lastName: d.lastName, phone, email: d.email || null, locale: d.locale },
        });
      } else if (!patient.email && d.email) {
        await tx.patient.update({ where: { id: patient.id }, data: { email: d.email } });
      }

      return tx.appointment.create({
        data: {
          reference: makeReference(),
          patientId: patient.id,
          serviceId: service?.id ?? null,
          startsAt,
          endsAt,
          status: "PENDING",
          source: "WEBSITE",
          patientNote: d.note || null,
        },
      });
    },
    { isolationLevel: "Serializable" },
  ).catch((e) => {
    console.error("booking failed", e);
    return null;
  });

  if (!result) return { ok: false, error: "slotTaken" };
  await logActivity(null, "appointment.request", {
    entity: "Appointment",
    entityId: result.id,
    summary: `Demande en ligne ${result.reference} — ${d.firstName} ${d.lastName}`,
  });
  return { ok: true, reference: result.reference, startsAt: result.startsAt.toISOString(), endsAt: result.endsAt.toISOString() };
}
