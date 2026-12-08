import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { productsByCat3, productsOfFarm, shareAsProduct, sortProductsSeasonalFirst, withFarm } from "@/lib/catalog";
import { marketFromRequest, productsForMarket } from "@/lib/market";
import { withQuota } from "@/lib/quota";
import { SHARES } from "@/seed/content";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const sp = req.nextUrl.searchParams;
  const market = marketFromRequest(req);
  const cat3 = sp.get("cat3");
  const farmId = sp.get("farmId");
  const q = sp.get("q");
  const withShares = sp.get("withShares") === "1";
  let items = productsForMarket(market).map(withFarm);
  if (cat3) items = productsByCat3(cat3, market);
  else if (farmId) items = productsOfFarm(farmId);
  if (q) {
    const needle = q.trim();
    if (needle) items = items.filter((p) => p.title.includes(needle) || p.cat3.includes(needle));
  }
  items = sortProductsSeasonalFirst(items);
  items = withQuota(items);
  if (withShares) {
    const shareItems = SHARES.filter((s) => market === "eco").map(shareAsProduct);
    items = [...items, ...shareItems];
  }
  return NextResponse.json({ ok: true, data: { items, market } });
}
