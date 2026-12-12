import "server-only";
import { db } from "@/lib/db";

/** The first-run setup stays open until the first account exists. */
export async function setupOpen() {
  return (await db.user.count()) === 0;
}

export const setupKeyRequired = () => Boolean(process.env.SETUP_KEY);
