"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { assertPermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { logActivity } from "@/lib/activity";
import { normalizePhone } from "@/lib/utils";
import { guard, optStr, revalidateAdmin, str, type ActionResult } from "./helpers";

const schema = z.object({
  firstName: z.string().trim().min(2, "prénom requis").max(60),
  lastName: z.string().trim().min(2, "nom requis").max(60),
  phone: z.string().trim().min(8, "téléphone requis").max(20),
  email: z.email().nullable(),
  birthDate: z.string().nullable(),
  gender: z.enum(["MALE", "FEMALE"]).nullable(),
  cin: z.string().max(20).nullable(),
  address: z.string().max(200).nullable(),
  insurance: z.string().max(60).nullable(),
  locale: z.enum(["fr", "ar", "en"]),
});

function read(form: FormData) {
  const d = schema.parse({
    firstName: str(form.get("firstName")),
    lastName: str(form.get("lastName")),
    phone: str(form.get("phone")),
    email: optStr(form.get("email")),
    birthDate: optStr(form.get("birthDate")),
    gender: optStr(form.get("gender")),
    cin: optStr(form.get("cin")),
    address: optStr(form.get("address")),
    insurance: optStr(form.get("insurance")),
    locale: str(form.get("locale")) || "fr",
  });
  return { ...d, phone: normalizePhone(d.phone), birthDate: d.birthDate ? new Date(`${d.birthDate}T00:00:00Z`) : null };
}

export async function createPatient(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("patients.manage");
    const data = read(form);
    const medical = can(user.role, "patients.medical")
      ? { allergies: optStr(form.get("allergies")), medicalInfo: optStr(form.get("medicalInfo")) }
      : {};
    const p = await db.patient.create({ data: { ...data, ...medical } });
    await logActivity(user.id, "patient.create", { entity: "Patient", entityId: p.id, summary: `Patient ${p.firstName} ${p.lastName} créé` });
    revalidateAdmin();
    redirect(`/admin/patients/${p.id}`);
  });
}

export async function updatePatient(id: string, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("patients.manage");
    const data = read(form);
    const medical = can(user.role, "patients.medical")
      ? { allergies: optStr(form.get("allergies")), medicalInfo: optStr(form.get("medicalInfo")) }
      : {};
    await db.patient.update({ where: { id }, data: { ...data, ...medical } });
    await logActivity(user.id, "patient.update", { entity: "Patient", entityId: id, summary: `Dossier ${data.firstName} ${data.lastName} modifié` });
    revalidateAdmin();
    return { ok: true, message: "Dossier patient enregistré." };
  });
}

export async function deletePatient(id: string): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("patients.delete");
    const p = await db.patient.delete({ where: { id } });
    await logActivity(user.id, "patient.delete", { entity: "Patient", entityId: id, summary: `Patient ${p.firstName} ${p.lastName} supprimé` });
    revalidateAdmin();
    redirect("/admin/patients");
  });
}

export async function addPatientNote(patientId: string, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("patients.manage");
    const body = z.string().trim().min(1, "note vide").max(4000).parse(str(form.get("body")));
    await db.patientNote.create({ data: { patientId, authorId: user.id, body } });
    revalidateAdmin();
    return { ok: true, message: "Note ajoutée." };
  });
}

export async function deletePatientNote(id: string): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("patients.manage");
    const note = await db.patientNote.findUniqueOrThrow({ where: { id } });
    if (note.authorId !== user.id && !can(user.role, "patients.delete")) return { ok: false, error: "Vous ne pouvez supprimer que vos propres notes." };
    await db.patientNote.delete({ where: { id } });
    revalidateAdmin();
    return { ok: true };
  });
}
