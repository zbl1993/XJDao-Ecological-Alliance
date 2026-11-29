import { allCat3 } from "@/seed/catalog";
import { expandQuery } from "@/seed/aliases";
import { productCounts, toFarmData, withFarm } from "@/lib/catalog";
import { farmsForMarket, productsForMarket, type Market } from "@/lib/market";
import type { FarmData, ProductData } from "@/components/types";

export type CategoryHit = { name: string; cat1: string; cat2: string; count: number };

export type MarketSearchResult = {
  products: ProductData[];
  farms: FarmData[];
  categories: CategoryHit[];
  total: number;
};

export function searchMarket(query: string, market: Market): MarketSearchResult {
  const terms = expandQuery(query);
  if (terms.length === 0) return { products: [], farms: [], categories: [], total: 0 };
  const counts = productCounts(market);

  const matched = [...allCat3()]
    .filter(({ cat3 }) => terms.some((t) => cat3.name.includes(t)))
    .map(({ cat1, cat2, cat3 }) => ({ name: cat3.name, cat1: cat1.name, cat2: cat2.name, count: counts[cat3.name] ?? 0 }));

  const products = productsForMarket(market)
    .filter((p) => terms.some((t) => p.title.includes(t) || p.cat3.includes(t)))
    .map(withFarm)
    .sort((a, b) => b.rating - a.rating);

  const farms = farmsForMarket(market)
    .filter((f) => terms.some((t) => f.name.includes(t) || f.city.includes(t) || f.district.includes(t) || f.slogan.includes(t)))
    .map(toFarmData);

  const categories = matched.sort((a, b) => b.count - a.count);

  return { products, farms, categories, total: products.length + farms.length + categories.length };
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
