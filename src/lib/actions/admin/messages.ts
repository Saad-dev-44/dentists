"use server";

import { db } from "@/lib/db";
import { assertPermission } from "@/lib/auth/dal";
import { guard, revalidateAdmin, type ActionResult } from "./helpers";

export async function setMessageRead(id: string, read: boolean): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("messages.manage");
    await db.contactMessage.update({ where: { id }, data: { read } });
    revalidateAdmin();
    return { ok: true };
  });
}

export async function archiveMessage(id: string, archived: boolean): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("messages.manage");
    await db.contactMessage.update({ where: { id }, data: { archived, read: true } });
    revalidateAdmin();
    return { ok: true };
  });
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("messages.manage");
    await db.contactMessage.delete({ where: { id } });
    revalidateAdmin();
    return { ok: true };
  });
}
