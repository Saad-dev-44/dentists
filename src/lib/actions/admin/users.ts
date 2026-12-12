"use server";

import { z } from "zod";
import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { assertPermission } from "@/lib/auth/dal";
import { assignableRoles, canManageUser, ROLE_LABELS } from "@/lib/auth/permissions";
import { generatePassword, hashPassword, passwordIssues } from "@/lib/auth/password";
import { destroyAllSessions } from "@/lib/auth/session";
import { logActivity } from "@/lib/activity";
import { bool, guard, optStr, revalidateAdmin, str, type ActionResult } from "./helpers";

const ROLES = ["OWNER", "ADMIN", "DENTIST", "SECRETARY", "ASSISTANT"] as const;

const createSchema = z.object({
  name: z.string().trim().min(2, "nom requis").max(80),
  email: z.email("e-mail invalide").transform((e) => e.toLowerCase()),
  phone: z.string().trim().max(20).nullable(),
  role: z.enum(ROLES),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export async function createUser(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const actor = await assertPermission("users.manage");
    const data = createSchema.parse({
      name: str(form.get("name")),
      email: str(form.get("email")),
      phone: optStr(form.get("phone")),
      role: str(form.get("role")),
      color: str(form.get("color")) || "#1E9BD7",
    });
    if (!assignableRoles(actor.role).includes(data.role)) return { ok: false, error: "Vous ne pouvez pas attribuer ce rôle." };
    if (await db.user.findUnique({ where: { email: data.email } })) return { ok: false, error: "Un compte existe déjà avec cet e-mail." };
    const chosen = String(form.get("password") ?? "");
    if (chosen) {
      const issue = passwordIssues(chosen);
      if (issue) return { ok: false, error: issue };
    }
    const password = chosen || generatePassword();
    // A generated password is always temporary; a chosen one only if the owner asks for it.
    const mustChangePassword = !chosen || bool(form.get("mustChange"));
    const user = await db.user.create({ data: { ...data, passwordHash: await hashPassword(password), mustChangePassword } });
    await logActivity(actor.id, "user.create", { entity: "User", entityId: user.id, summary: `Compte ${user.name} (${ROLE_LABELS[user.role]}) créé` });
    revalidateAdmin();
    return {
      ok: true,
      message: `Compte créé. Communiquez ces identifiants à ${user.name} — le mot de passe ne sera plus affiché.`,
      data: { email: user.email, password, temporary: mustChangePassword },
    };
  });
}

async function loadTarget(actorRole: Role, id: string) {
  const target = await db.user.findUniqueOrThrow({ where: { id } });
  if (!canManageUser(actorRole)) throw new Error("forbidden");
  return target;
}

export async function updateUser(id: string, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const actor = await assertPermission("users.manage");
    const target = await loadTarget(actor.role, id).catch(() => null);
    if (!target) return { ok: false, error: "Vous ne pouvez pas modifier ce compte." };
    const role = z.enum(ROLES).parse(str(form.get("role")) || target.role);
    const active = bool(form.get("active"));
    if (role !== target.role && !assignableRoles(actor.role).includes(role)) return { ok: false, error: "Vous ne pouvez pas attribuer ce rôle." };
    if (target.id === actor.id && (role !== target.role || !active)) return { ok: false, error: "Vous ne pouvez pas modifier votre propre rôle ou désactiver votre compte." };
    if (target.role === "OWNER" && (role !== "OWNER" || !active)) {
      const owners = await db.user.count({ where: { role: "OWNER", active: true } });
      if (owners <= 1) return { ok: false, error: "Le cabinet doit garder au moins un propriétaire actif." };
    }
    await db.user.update({
      where: { id },
      data: {
        name: str(form.get("name")) || target.name,
        phone: optStr(form.get("phone")),
        color: str(form.get("color")) || target.color,
        role,
        active,
      },
    });
    if (!active) await destroyAllSessions(id);
    await logActivity(actor.id, "user.update", {
      entity: "User",
      entityId: id,
      summary: `Compte ${target.name} : ${ROLE_LABELS[role]}${active ? "" : " (désactivé)"}`,
    });
    revalidateAdmin();
    return { ok: true, message: "Compte mis à jour." };
  });
}

export async function resetUserPassword(id: string): Promise<ActionResult> {
  return guard(async () => {
    const actor = await assertPermission("users.manage");
    const target = await loadTarget(actor.role, id).catch(() => null);
    if (!target) return { ok: false, error: "Vous ne pouvez pas modifier ce compte." };
    const password = generatePassword();
    await db.user.update({
      where: { id },
      data: { passwordHash: await hashPassword(password), mustChangePassword: true, failedLogins: 0, lockedUntil: null },
    });
    await destroyAllSessions(id);
    await logActivity(actor.id, "user.reset_password", { entity: "User", entityId: id, summary: `Mot de passe de ${target.name} réinitialisé` });
    revalidateAdmin();
    return { ok: true, message: `Nouveau mot de passe temporaire pour ${target.name} :`, data: { email: target.email, password } };
  });
}

export async function deleteUser(id: string): Promise<ActionResult> {
  return guard(async () => {
    const actor = await assertPermission("users.manage");
    if (id === actor.id) return { ok: false, error: "Vous ne pouvez pas supprimer votre propre compte." };
    const target = await loadTarget(actor.role, id).catch(() => null);
    if (!target) return { ok: false, error: "Vous ne pouvez pas supprimer ce compte." };
    if (target.role === "OWNER" && (await db.user.count({ where: { role: "OWNER" } })) <= 1)
      return { ok: false, error: "Impossible de supprimer le dernier propriétaire." };
    await db.user.delete({ where: { id } });
    await logActivity(actor.id, "user.delete", { entity: "User", summary: `Compte ${target.name} supprimé` });
    revalidateAdmin();
    return { ok: true, message: "Compte supprimé." };
  });
}
