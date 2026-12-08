import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { nearbyFarms, toFarmData } from "@/lib/catalog";
import { farmsForMarket, marketFromRequest } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const sp = req.nextUrl.searchParams;
  const market = marketFromRequest(req);
  const scope = sp.get("scope") || "all";
  const adminCode = sp.get("adminCode") || "";
  let items = farmsForMarket(market);
  if (scope === "csa") items = items.filter((f) => f.csa);
  else if (scope === "nearby") items = nearbyFarms(5, market);
  if (adminCode) {
    const parts = adminCode.split(/[/|-]/).filter(Boolean);
    items = items.filter((f) => parts.every((p) => f.province === p || f.city === p || f.district === p));
  }
  return NextResponse.json({ ok: true, data: { items: items.map(toFarmData), market } });
}
