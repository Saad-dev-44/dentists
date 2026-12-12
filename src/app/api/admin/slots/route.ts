import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/auth/session";
import { getSlots } from "@/lib/availability";
import { isDateKey } from "@/lib/time";

export async function GET(req: NextRequest) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const date = req.nextUrl.searchParams.get("date");
  const duration = Number(req.nextUrl.searchParams.get("duration") || 30);
  if (!isDateKey(date)) return NextResponse.json({ slots: [] });
  const slots = await getSlots(date, Math.min(Math.max(duration, 5), 480), { ignoreNotice: true });
  return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
}
