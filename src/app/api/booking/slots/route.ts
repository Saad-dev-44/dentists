import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSlots } from "@/lib/availability";
import { isDateKey } from "@/lib/time";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  const serviceId = req.nextUrl.searchParams.get("service");
  if (!isDateKey(date)) return NextResponse.json({ error: "invalid date" }, { status: 400 });
  const service = serviceId ? await db.service.findUnique({ where: { id: serviceId }, select: { durationMin: true } }) : null;
  const slots = await getSlots(date, service?.durationMin ?? 30);
  return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
}
