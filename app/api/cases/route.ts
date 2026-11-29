import { NextRequest, NextResponse } from "next/server";
import { listPublicCases } from "@/lib/cases";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const farmId = req.nextUrl.searchParams.get("farmId") || undefined;
  return NextResponse.json({ ok: true, data: { cases: listPublicCases(farmId) } });
}
