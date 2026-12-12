"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { assertPermission } from "@/lib/auth/dal";
import { logActivity } from "@/lib/activity";
import { TAGS } from "@/lib/content";
import { isDateKey } from "@/lib/time";
import { bool, guard, optStr, revalidateAdmin, str, type ActionResult } from "./helpers";

const time = z.string().regex(/^\d{2}:\d{2}$/);

export async function saveOpeningHours(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("schedule.manage");
    for (let d = 0; d <= 6; d++) {
      const isOpen = bool(form.get(`open_${d}`));
      const openTime = str(form.get(`from_${d}`)) || "09:00";
      const closeTime = str(form.get(`to_${d}`)) || "18:00";
      const breakStart = optStr(form.get(`bfrom_${d}`));
      const breakEnd = optStr(form.get(`bto_${d}`));
      time.parse(openTime);
      time.parse(closeTime);
      if (isOpen && openTime >= closeTime) return { ok: false, error: "L'heure de fermeture doit être après l'ouverture." };
      if ((breakStart && !breakEnd) || (!breakStart && breakEnd)) return { ok: false, error: "Indiquez le début et la fin de la pause." };
      await db.openingHour.upsert({
        where: { dayOfWeek: d },
        update: { isOpen, openTime, closeTime, breakStart, breakEnd },
        create: { dayOfWeek: d, isOpen, openTime, closeTime, breakStart, breakEnd },
      });
    }
    await logActivity(user.id, "schedule.update", { summary: "Horaires d'ouverture modifiés" });
    revalidateAdmin(TAGS.schedule);
    return { ok: true, message: "Horaires enregistrés et publiés sur le site." };
  });
}

export async function addClosedDay(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("schedule.manage");
    const date = str(form.get("date"));
    if (!isDateKey(date)) return { ok: false, error: "Date invalide." };
    await db.closedDay.upsert({
      where: { date: new Date(`${date}T00:00:00Z`) },
      update: { reasonFr: optStr(form.get("reason")) },
      create: { date: new Date(`${date}T00:00:00Z`), reasonFr: optStr(form.get("reason")) },
    });
    await logActivity(user.id, "schedule.closed_day", { summary: `Fermeture exceptionnelle le ${date}` });
    revalidateAdmin(TAGS.schedule);
    return { ok: true, message: "Jour de fermeture ajouté." };
  });
}

export async function removeClosedDay(id: string): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("schedule.manage");
    await db.closedDay.delete({ where: { id } });
    revalidateAdmin(TAGS.schedule);
    return { ok: true };
  });
}

const bookingSchema = z.object({
  slotMinutes: z.coerce.number().int().min(5).max(120),
  minNoticeHours: z.coerce.number().int().min(0).max(168),
  maxDaysAhead: z.coerce.number().int().min(1).max(365),
  slotCapacity: z.coerce.number().int().min(1).max(10),
  bookingEnabled: z.boolean(),
});

export async function saveBookingRules(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("schedule.manage");
    const data = bookingSchema.parse({
      slotMinutes: str(form.get("slotMinutes")),
      minNoticeHours: str(form.get("minNoticeHours")),
      maxDaysAhead: str(form.get("maxDaysAhead")),
      slotCapacity: str(form.get("slotCapacity")),
      bookingEnabled: bool(form.get("bookingEnabled")),
    });
    await db.settings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
    await logActivity(user.id, "settings.booking", { summary: "Règles de réservation modifiées" });
    revalidateAdmin(TAGS.settings);
    return { ok: true, message: "Règles de réservation enregistrées." };
  });
}

const settingsSchema = z.object({
  clinicName: z.string().trim().min(2).max(120),
  doctorName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  whatsapp: z.string().trim().max(20).nullable(),
  email: z.email().nullable(),
  instagram: z.string().trim().max(60).nullable(),
  facebook: z.url().nullable(),
  addressFr: z.string().trim().min(5).max(250),
  addressAr: z.string().trim().max(250),
  addressEn: z.string().trim().max(250),
  mapsUrl: z.url().nullable(),
  latitude: z.coerce.number().min(-90).max(90).nullable(),
  longitude: z.coerce.number().min(-180).max(180).nullable(),
  announcementFr: z.string().max(200).nullable(),
  announcementAr: z.string().max(200).nullable(),
  announcementEn: z.string().max(200).nullable(),
});

export async function saveSettings(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("settings.manage");
    const num = (k: string) => (optStr(form.get(k)) === null ? null : str(form.get(k)));
    const data = settingsSchema.parse({
      clinicName: str(form.get("clinicName")),
      doctorName: str(form.get("doctorName")),
      phone: str(form.get("phone")),
      whatsapp: optStr(form.get("whatsapp")),
      email: optStr(form.get("email")),
      instagram: optStr(form.get("instagram"))?.replace(/^@/, "") ?? null,
      facebook: optStr(form.get("facebook")),
      addressFr: str(form.get("addressFr")),
      addressAr: str(form.get("addressAr")),
      addressEn: str(form.get("addressEn")),
      mapsUrl: optStr(form.get("mapsUrl")),
      latitude: num("latitude"),
      longitude: num("longitude"),
      announcementFr: optStr(form.get("announcementFr")),
      announcementAr: optStr(form.get("announcementAr")),
      announcementEn: optStr(form.get("announcementEn")),
    });
    await db.settings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
    await logActivity(user.id, "settings.update", { summary: "Informations du cabinet modifiées" });
    revalidateAdmin(TAGS.settings);
    return { ok: true, message: "Paramètres enregistrés et publiés sur le site." };
  });
}
