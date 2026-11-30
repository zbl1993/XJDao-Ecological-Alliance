import { expandQuery } from "@/lib/aliases";
import { toFarmData, withFarm } from "@/lib/catalog";
import { farmsForMarket, productsForMarket, type Market } from "@/lib/market";
import type { FarmData, ProductData } from "@/components/types";

export type MarketSearchResult = {
  products: ProductData[];
  farms: FarmData[];
  total: number;
};

/** 站内搜索：只命中商品与店铺，不做目录/分类入口的检索 */
export function searchMarket(query: string, market: Market): MarketSearchResult {
  const terms = expandQuery(query);
  if (terms.length === 0) return { products: [], farms: [], total: 0 };

  const products = productsForMarket(market)
    .filter((p) => terms.some((t) => p.title.includes(t) || p.cat3.includes(t)))
    .map(withFarm)
    .sort((a, b) => b.rating - a.rating);

  const farms = farmsForMarket(market)
    .filter((f) => terms.some((t) => f.name.includes(t) || f.city.includes(t) || f.district.includes(t) || f.slogan.includes(t)))
    .map(toFarmData);

  return { products, farms, total: products.length + farms.length };
}

export function searchWithOtherMarket(query: string, market: Market) {
  const current = searchMarket(query, market);
  const otherMarket: Market = market === "eco" ? "rural" : "eco";
  const other = searchMarket(query, otherMarket);
  return {
    query,
    market,
    terms: expandQuery(query),
    current,
    otherMarket,
    otherCount: other.total,
  };
}
