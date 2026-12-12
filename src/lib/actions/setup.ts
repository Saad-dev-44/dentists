"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/content";
import { hashPassword, passwordIssues } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { logActivity } from "@/lib/activity";
import { installDefaultContent } from "@/lib/setup/defaults";
import { guard, optStr, str, type ActionResult } from "./admin/helpers";

const schema = z.object({
  name: z.string().trim().min(2, "nom requis").max(80),
  email: z.email("e-mail invalide").transform((e) => e.toLowerCase()),
  phone: z.string().trim().max(20).nullable(),
  password: z.string(),
  confirm: z.string(),
});

function sameSecret(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * First-run installation, from the browser: creates the owner account and the
 * clinic's default content. Only works while the database has no account.
 */
export async function completeSetup(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const result = await guard(async () => {
    const key = process.env.SETUP_KEY;
    if (key && !sameSecret(str(form.get("setupKey")), key)) return { ok: false, error: "Code d'installation incorrect." };

    const data = schema.parse({
      name: str(form.get("name")),
      email: str(form.get("email")),
      phone: optStr(form.get("phone")),
      password: String(form.get("password") ?? ""),
      confirm: String(form.get("confirm") ?? ""),
    });
    if (data.password !== data.confirm) return { ok: false, error: "Les deux mots de passe ne correspondent pas." };
    const issue = passwordIssues(data.password);
    if (issue) return { ok: false, error: issue };

    const passwordHash = await hashPassword(data.password);
    // Advisory lock: two simultaneous submissions can't both create an owner.
    const owner = await db.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(424242)`;
      if ((await tx.user.count()) > 0) return null;
      return tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: "OWNER",
          color: "#E5322B",
          passwordHash,
          lastLoginAt: new Date(),
        },
      });
    });
    if (!owner) return { ok: false, error: "L'installation est déjà terminée. Connectez-vous." };

    await installDefaultContent(db);
    for (const tag of Object.values(TAGS)) updateTag(tag);
    revalidatePath("/", "layout");

    await createSession(owner.id);
    await logActivity(owner.id, "setup.complete", { summary: "Installation du cabinet et création du compte propriétaire" });
    return { ok: true };
  });
  if (result?.ok) redirect("/admin");
  return result;
}
