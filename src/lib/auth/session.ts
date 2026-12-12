import "server-only";
import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "cab_session";
const SESSION_DAYS = 7;

function toHex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token: string) {
  return toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
}

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
}

/** Creates a DB-backed session; only the SHA-256 of the token is stored. */
export async function createSession(userId: string) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const h = await headers();
  await db.session.create({
    data: {
      id: await hashToken(token),
      userId,
      expiresAt,
      ip: await clientIp(),
      userAgent: h.get("user-agent")?.slice(0, 250) ?? null,
    },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function readSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = await hashToken(token);
  const session = await db.session.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true, active: true, mustChangePassword: true, color: true },
      },
    },
  });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;

  // sliding refresh at most once per hour
  if (Date.now() - session.lastSeen.getTime() > 36e5) {
    await db.session
      .update({ where: { id }, data: { lastSeen: new Date(), expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5) } })
      .catch(() => {});
  }
  return session;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: await hashToken(token) } });
  store.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId: string) {
  await db.session.deleteMany({ where: { userId } });
}
