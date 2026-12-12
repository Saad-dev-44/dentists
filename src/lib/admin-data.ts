import "server-only";
import { db } from "@/lib/db";

export async function serviceOptions() {
  const s = await db.service.findMany({ orderBy: { position: "asc" }, select: { id: true, nameFr: true, durationMin: true } });
  return s.map((x) => ({ id: x.id, label: x.nameFr, duration: x.durationMin }));
}

export async function dentistOptions() {
  const u = await db.user.findMany({
    where: { active: true, role: { in: ["OWNER", "DENTIST"] } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true },
  });
  return u.map((x) => ({ id: x.id, label: x.name }));
}
