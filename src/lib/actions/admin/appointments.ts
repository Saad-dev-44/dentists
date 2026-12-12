"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { AppointmentStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { assertPermission } from "@/lib/auth/dal";
import { logActivity } from "@/lib/activity";
import { clinicToUtc, isDateKey, formatClinicDateTime } from "@/lib/time";
import { makeReference, normalizePhone } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/labels";
import { guard, optStr, revalidateAdmin, str, bool, type ActionResult } from "./helpers";

export async function setAppointmentStatus(id: string, status: AppointmentStatus): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("appointments.manage");
    const appt = await db.appointment.update({
      where: { id },
      data: { status },
      include: { patient: { select: { firstName: true, lastName: true } } },
    });
    await logActivity(user.id, `appointment.${status.toLowerCase()}`, {
      entity: "Appointment",
      entityId: id,
      summary: `${appt.reference} → ${STATUS_LABELS[status]} (${appt.patient.firstName} ${appt.patient.lastName})`,
    });
    revalidateAdmin();
    return { ok: true, message: `Rendez-vous : ${STATUS_LABELS[status]}.` };
  });
}

const apptSchema = z.object({
  serviceId: z.string().nullable(),
  dentistId: z.string().nullable(),
  date: z.string().refine(isDateKey, "date invalide"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "heure invalide"),
  duration: z.coerce.number().int().min(5).max(480),
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
  source: z.enum(["WEBSITE", "PHONE", "WALK_IN", "STAFF"]),
  internalNote: z.string().max(2000).nullable(),
});

function readAppt(form: FormData) {
  return apptSchema.parse({
    serviceId: optStr(form.get("serviceId")),
    dentistId: optStr(form.get("dentistId")),
    date: str(form.get("date")),
    time: str(form.get("time")),
    duration: str(form.get("duration")) || "30",
    status: str(form.get("status")) || "CONFIRMED",
    source: str(form.get("source")) || "PHONE",
    internalNote: optStr(form.get("internalNote")),
  });
}

async function overlapCount(startsAt: Date, endsAt: Date, excludeId?: string) {
  return db.appointment.count({
    where: {
      id: excludeId ? { not: excludeId } : undefined,
      status: { in: ["PENDING", "CONFIRMED"] },
      startsAt: { lt: endsAt },
      endsAt: { gt: startsAt },
    },
  });
}

export async function createAppointment(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("appointments.manage");
    const a = readAppt(form);
    const startsAt = clinicToUtc(a.date, a.time);
    const endsAt = new Date(startsAt.getTime() + a.duration * 60000);

    const settings = await db.settings.findUnique({ where: { id: 1 } });
    if (!bool(form.get("force")) && (await overlapCount(startsAt, endsAt)) >= (settings?.slotCapacity ?? 1)) {
      return { ok: false, error: "Ce créneau chevauche un autre rendez-vous. Cochez « Forcer » pour l'ajouter quand même." };
    }

    let patientId = optStr(form.get("patientId"));
    if (!patientId) {
      const p = z
        .object({
          firstName: z.string().trim().min(2, "prénom requis"),
          lastName: z.string().trim().min(2, "nom requis"),
          phone: z.string().trim().min(8, "téléphone requis"),
        })
        .parse({ firstName: str(form.get("firstName")), lastName: str(form.get("lastName")), phone: str(form.get("phone")) });
      const phone = normalizePhone(p.phone);
      const existing = await db.patient.findFirst({ where: { phone } });
      patientId = existing?.id ?? (await db.patient.create({ data: { firstName: p.firstName, lastName: p.lastName, phone } })).id;
    }

    const appt = await db.appointment.create({
      data: {
        reference: makeReference(),
        patientId,
        serviceId: a.serviceId,
        dentistId: a.dentistId,
        createdById: user.id,
        startsAt,
        endsAt,
        status: a.status,
        source: a.source,
        internalNote: a.internalNote,
      },
      include: { patient: true },
    });
    await logActivity(user.id, "appointment.create", {
      entity: "Appointment",
      entityId: appt.id,
      summary: `${appt.reference} créé — ${appt.patient.firstName} ${appt.patient.lastName}, ${formatClinicDateTime(startsAt)}`,
    });
    revalidateAdmin();
    redirect(`/admin/appointments/${appt.id}?created=1`);
  });
}

export async function updateAppointment(id: string, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("appointments.manage");
    const a = readAppt(form);
    const startsAt = clinicToUtc(a.date, a.time);
    const endsAt = new Date(startsAt.getTime() + a.duration * 60000);
    const settings = await db.settings.findUnique({ where: { id: 1 } });
    if (
      ["PENDING", "CONFIRMED"].includes(a.status) &&
      !bool(form.get("force")) &&
      (await overlapCount(startsAt, endsAt, id)) >= (settings?.slotCapacity ?? 1)
    ) {
      return { ok: false, error: "Ce créneau chevauche un autre rendez-vous. Cochez « Forcer » pour enregistrer quand même." };
    }
    const appt = await db.appointment.update({
      where: { id },
      data: {
        serviceId: a.serviceId,
        dentistId: a.dentistId,
        startsAt,
        endsAt,
        status: a.status,
        source: a.source,
        internalNote: a.internalNote,
        cancelReason: optStr(form.get("cancelReason")),
      },
    });
    await logActivity(user.id, "appointment.update", { entity: "Appointment", entityId: id, summary: `${appt.reference} modifié` });
    revalidateAdmin();
    return { ok: true, message: "Rendez-vous enregistré." };
  });
}

export async function deleteAppointment(id: string): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("patients.delete");
    const appt = await db.appointment.delete({ where: { id } });
    await logActivity(user.id, "appointment.delete", { entity: "Appointment", entityId: id, summary: `${appt.reference} supprimé` });
    revalidateAdmin();
    redirect("/admin/appointments");
  });
}
