import { NextResponse, type NextRequest } from "next/server";
import { bookingWindow } from "@/lib/availability";

export async function GET(req: NextRequest) {
  void req.nextUrl.searchParams; // request-bound → always dynamic
  return NextResponse.json(await bookingWindow(), { headers: { "Cache-Control": "no-store" } });
}
