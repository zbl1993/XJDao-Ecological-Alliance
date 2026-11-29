import { NextRequest, NextResponse } from "next/server";
import { catalogData } from "@/lib/catalog";
import { marketFromRequest } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const cat1 = req.nextUrl.searchParams.get("cat1");
  const market = marketFromRequest(req);
  const data = catalogData(cat1, market);
  return NextResponse.json({ ok: true, data });
}
