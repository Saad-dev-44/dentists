import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await readSession();
  if (!session || !can(session.user.role, "patients.view")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ patients: [] });
  const digits = q.replace(/\D/g, "");
  const patients = await db.patient.findMany({
    where: {
      OR: [
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
      ],
    },
    select: { id: true, firstName: true, lastName: true, phone: true },
    take: 8,
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ patients }, { headers: { "Cache-Control": "no-store" } });
}
