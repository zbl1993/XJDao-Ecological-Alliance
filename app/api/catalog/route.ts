import { NextRequest, NextResponse } from "next/server";
import { catalogData } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const cat1 = req.nextUrl.searchParams.get("cat1");
  const data = catalogData(cat1);
  return NextResponse.json({ ok: true, data });
}
