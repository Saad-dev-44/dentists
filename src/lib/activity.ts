import "server-only";
import { db } from "@/lib/db";
import { clientIp } from "@/lib/auth/session";

export async function logActivity(
  userId: string | null,
  action: string,
  opts: { entity?: string; entityId?: string; summary?: string } = {},
) {
  try {
    await db.activityLog.create({
      data: { userId, action, entity: opts.entity, entityId: opts.entityId, summary: opts.summary, ip: await clientIp() },
    });
  } catch (e) {
    console.error("activity log failed", e);
  }
}
