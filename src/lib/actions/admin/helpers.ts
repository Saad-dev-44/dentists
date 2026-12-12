import "server-only";
import { refresh, revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { ForbiddenError } from "@/lib/auth/dal";

export type ActionResult = { ok: boolean; message?: string; error?: string; data?: Record<string, unknown> } | null;

/** Refresh admin views (and optionally public cached content) after a mutation. */
export function revalidateAdmin(...tags: string[]) {
  for (const t of tags) updateTag(t);
  revalidatePath("/admin", "layout");
  refresh();
}

export function zodMessage(err: z.ZodError) {
  const first = err.issues[0];
  if (!first) return "Données invalides.";
  const field = first.path.join(".");
  return field ? `Champ « ${field} » invalide : ${first.message}` : first.message;
}

/** Wraps an action body: converts permission / validation / unknown errors to an ActionResult. */
export async function guard(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: zodMessage(e) };
    // let Next.js redirect / notFound bubble up
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e;
    console.error(e);
    return { ok: false, error: "Une erreur inattendue est survenue." };
  }
}

export const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
export const optStr = (v: FormDataEntryValue | null) => {
  const s = str(v);
  return s.length ? s : null;
};
export const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true" || v === "1";
