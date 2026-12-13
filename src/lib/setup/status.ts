import "server-only";
import { db } from "@/lib/db";
import { databaseUrls } from "@/lib/db-url.mjs";

export type DbHealth =
  | { ok: true; empty: boolean }
  | { ok: false; reason: "missing" | "tables" | "unreachable"; detail?: string };

/** Database state, for the login / setup screens. Never throws. */
export async function dbHealth(): Promise<DbHealth> {
  if (!databaseUrls().pooled) return { ok: false, reason: "missing" };
  try {
    const users = await db.user.count();
    return { ok: true, empty: users === 0 };
  } catch (e) {
    const code = (e as { code?: string }).code;
    const detail = (e as Error).message.trim().split("\n").at(-1)?.slice(0, 300);
    if (code === "P2021") return { ok: false, reason: "tables", detail };
    return { ok: false, reason: "unreachable", detail };
  }
}

export const setupKeyRequired = () => Boolean(process.env.SETUP_KEY);
