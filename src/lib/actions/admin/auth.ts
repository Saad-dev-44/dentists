"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroyAllSessions, destroySession, readSession } from "@/lib/auth/session";
import { hashPassword, passwordIssues, verifyPassword } from "@/lib/auth/password";
import { getCurrentUser } from "@/lib/auth/dal";
import { logActivity } from "@/lib/activity";
import { guard, revalidateAdmin, str, type ActionResult } from "./helpers";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export async function login(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const email = str(form.get("email")).toLowerCase();
  const password = str(form.get("password"));
  const next = str(form.get("next"));
  if (!email || !password) return { ok: false, error: "Saisissez votre e-mail et votre mot de passe." };

  const user = await db.user.findUnique({ where: { email } });
  const generic = { ok: false, error: "E-mail ou mot de passe incorrect." } as const;

  if (!user) {
    await verifyPassword(password, "$2b$12$ZUPubzM3sAd9mPAPokY47OR7XdVTBKy1iGdgW3kAPq1Z11wCKAhDi"); // constant time
    return generic;
  }
  if (!user.active) return { ok: false, error: "Ce compte est désactivé. Contactez le propriétaire du cabinet." };
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const min = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    return { ok: false, error: `Trop de tentatives. Réessayez dans ${min} min.` };
  }

  if (!(await verifyPassword(password, user.passwordHash))) {
    const failed = user.failedLogins + 1;
    await db.user.update({
      where: { id: user.id },
      data: { failedLogins: failed, lockedUntil: failed >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60000) : null },
    });
    await logActivity(user.id, "auth.failed", { summary: `Échec de connexion (${failed}/${MAX_ATTEMPTS})` });
    return generic;
  }

  await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
  await createSession(user.id);
  await logActivity(user.id, "auth.login", { summary: "Connexion" });
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) await logActivity(user.id, "auth.logout", { summary: "Déconnexion" });
  await destroySession();
  redirect("/admin/login");
}

const pwSchema = z.object({ current: z.string().min(1), next: z.string(), confirm: z.string() });

export async function changePassword(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const session = await readSession();
    if (!session) redirect("/admin/login");
    const { current, next, confirm } = pwSchema.parse(Object.fromEntries(form));
    const user = await db.user.findUniqueOrThrow({ where: { id: session.userId } });
    if (!(await verifyPassword(current, user.passwordHash))) return { ok: false, error: "Mot de passe actuel incorrect." };
    if (next !== confirm) return { ok: false, error: "Les deux mots de passe ne correspondent pas." };
    const issue = passwordIssues(next);
    if (issue) return { ok: false, error: issue };
    if (next === current) return { ok: false, error: "Choisissez un mot de passe différent de l'actuel." };
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next), mustChangePassword: false } });
    // sign out every other device
    await db.session.deleteMany({ where: { userId: user.id, id: { not: session.id } } });
    await logActivity(user.id, "auth.password_changed", { summary: "Mot de passe modifié" });
    revalidateAdmin();
    return { ok: true, message: "Mot de passe mis à jour. Les autres appareils ont été déconnectés." };
  });
}

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(20).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export async function updateProfile(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await getCurrentUser();
    if (!user) redirect("/admin/login");
    const data = profileSchema.parse(Object.fromEntries(form));
    await db.user.update({ where: { id: user.id }, data: { name: data.name, phone: data.phone || null, color: data.color } });
    revalidateAdmin();
    return { ok: true, message: "Profil enregistré." };
  });
}

export async function revokeOtherSessions(): Promise<ActionResult> {
  return guard(async () => {
    const session = await readSession();
    if (!session) redirect("/admin/login");
    const { count } = await db.session.deleteMany({ where: { userId: session.userId, id: { not: session.id } } });
    revalidateAdmin();
    return { ok: true, message: `${count} session(s) fermée(s).` };
  });
}

export async function signOutEverywhere() {
  const session = await readSession();
  if (session) await destroyAllSessions(session.userId);
  redirect("/admin/login");
}
