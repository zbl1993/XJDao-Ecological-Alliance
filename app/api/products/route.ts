import { NextRequest, NextResponse } from "next/server";
import { productsByCat3, productsOfFarm, sortProductsSeasonalFirst, withFarm } from "@/lib/catalog";
import { PRODUCTS } from "@/seed/content";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const cat3 = sp.get("cat3");
  const farmId = sp.get("farmId");
  const q = sp.get("q");
  let items = PRODUCTS.map(withFarm);
  if (cat3) items = productsByCat3(cat3);
  else if (farmId) items = productsOfFarm(farmId);
  if (q) {
    const needle = q.trim();
    if (needle) items = items.filter((p) => p.title.includes(needle) || p.cat3.includes(needle));
  }
  items = sortProductsSeasonalFirst(items);
  return NextResponse.json({ ok: true, data: { items } });
}
