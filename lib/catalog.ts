import { CATEGORIES, findCat3, getCat1 } from "@/seed/catalog";
import { FARMS, PRODUCTS, SHARES } from "@/seed/content";
import type { Farm, Product } from "@/lib/types";
import type { FarmData } from "@/components/types";
import { effectiveMarket, farmsForMarket, productsForMarket, type Market } from "@/lib/market";

export type ProductWithFarm = Product & {
  farmName: string;
  farmCity: string;
  farmMarket: Market;
  farmDistanceKm: number;
  farmProductPower: number;
  farmServiceQuality: number;
  farmCreditValue: number;
  farmReviewNorm: number;
  farmAcceptsRice: boolean;
  farmCreditRating: "A" | "B" | "C" | "D";
  quotaLimit?: number;
  quotaUsed?: number;
  quotaRemaining?: number;
  quotaState?: "ON_SALE" | "NEAR_LIMIT" | "LIMITED";
  quotaMessage?: string;
  /** 商品评价条数（演示派生：已售 × 5%，用于「好评率（评价数）」） */
  reviewCount: number;
  /** 联盟扶持接口位（§7.6）：仅角标，不影响排序 */
  allianceSupported: boolean;
};

export function getFarm(id: string): Farm | undefined {
  return FARMS.find((f) => f.id === id);
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function toFarmData(farm: Farm): FarmData {
  return { ...farm, market: effectiveMarket(farm) };
}

const CREDIT_VALUE: Record<string, number> = { A: 1, B: 0.8, C: 0.6, D: 0.4 };

export function creditValue(rating: string): number {
  return CREDIT_VALUE[rating] ?? 0.6;
}

export function reviewNorm(online: number, offline: number): number {
  return Math.min(1, Math.max(0, (online * 0.7 + offline * 0.3) / 5));
}

/** 联盟扶持（§7.6）：显式字段优先，缺省用稳定派生值占位 */
export function isAllianceSupported(p: Product): boolean {
  return p.allianceSupported ?? p.sales % 3 === 0;
}

/** 评价数（演示派生）：只用于卡片展示口径，真实评价二期接入 */
export function reviewCountOf(p: Product): number {
  return Math.max(3, Math.round(p.sales * 0.05));
}

export function withFarm(p: Product): ProductWithFarm {
  const farm = getFarm(p.farmId);
  return {
    ...p,
    reviewCount: reviewCountOf(p),
    allianceSupported: isAllianceSupported(p),
    farmName: farm?.name ?? "未知农场",
    farmCity: farm?.city ?? "",
    farmMarket: farm ? effectiveMarket(farm) : "rural",
    farmDistanceKm: farm?.distanceKm ?? 999,
    farmProductPower: farm?.productPower ?? 0,
    farmServiceQuality: farm?.serviceQuality ?? 0,
    farmCreditValue: farm ? creditValue(farm.creditRating) : 0.6,
    farmReviewNorm: farm ? reviewNorm(farm.reviewScoreOnline, farm.reviewScoreOffline) : 0.8,
    farmAcceptsRice: farm?.acceptsRice ?? false,
    farmCreditRating: farm?.creditRating ?? "B",
  };
}

export function productCounts(market: Market = "eco"): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of productsForMarket(market)) counts[p.cat3] = (counts[p.cat3] ?? 0) + 1;
  return counts;
}

export function productsByCat3(cat3: string, market: Market = "eco"): ProductWithFarm[] {
  return productsForMarket(market).filter((p) => p.cat3 === cat3).map(withFarm);
}

export function productsOfFarm(farmId: string): ProductWithFarm[] {
  return PRODUCTS.filter((p) => p.farmId === farmId).map(withFarm);
}

export function farmsWithShares(market: Market = "eco"): Farm[] {
  const ids = new Set(SHARES.map((s) => s.farmId));
  return farmsForMarket(market).filter((f) => f.csa && ids.has(f.id));
}

export function sharesOfFarm(farmId: string) {
  return SHARES.filter((s) => s.farmId === farmId);
}

export function getShare(id: string) {
  return SHARES.find((s) => s.id === id) ?? null;
}

/** 份额在购物车/结算中复用商品行结构 */
export function shareAsProduct(share: (typeof SHARES)[number]): ProductWithFarm {
  const farm = getFarm(share.farmId);
  return {
    id: share.id,
    title: share.name,
    cat3: "CSA份额",
    priceCents: share.priceCents,
    unit: "份额",
    rating: farm?.rating ?? 0,
    sales: 0,
    farmId: share.farmId,
    farmName: farm?.name ?? "未知农场",
    farmCity: farm?.city ?? "",
    farmMarket: farm ? effectiveMarket(farm) : "eco",
    farmDistanceKm: farm?.distanceKm ?? 999,
    farmProductPower: farm?.productPower ?? 0,
    farmServiceQuality: farm?.serviceQuality ?? 0,
    farmCreditValue: farm ? creditValue(farm.creditRating) : 0.6,
    farmReviewNorm: farm ? reviewNorm(farm.reviewScoreOnline, farm.reviewScoreOffline) : 0.8,
    farmAcceptsRice: farm?.acceptsRice ?? false,
    farmCreditRating: farm?.creditRating ?? "B",
    reviewCount: 0,
    allianceSupported: false,
    kind: "share",
  } as ProductWithFarm;
}

/** 份额配送日历：从下一个配送日开始，按周生成 */
export type DeliveryPeriodData = {
  index: number;
  date: string;
  month: number;
  year: number;
  day: number;
  status: "delivered" | "upcoming";
};

export function shareDeliveryPeriods(shareId: string, from: Date = new Date()): DeliveryPeriodData[] {
  const share = getShare(shareId);
  if (!share) return [];
  const countMatch = share.periodLabel.match(/(\d+)\s*期/);
  const count = countMatch ? Number(countMatch[1]) : 12;
  const weekday = share.deliveryDays?.[0] ?? 6; // 0=周日，6=周六
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  const delta = (weekday - start.getDay() + 7) % 7 || 7;
  start.setDate(start.getDate() + delta);
  const periods: DeliveryPeriodData[] = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i * 7);
    periods.push({
      index: i + 1,
      date: d.toISOString().slice(0, 10),
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      day: d.getDate(),
      status: d.getTime() < Date.now() ? "delivered" : "upcoming",
    });
  }
  return periods;
}

/** 商品默认分（规划 §7.1 五因子）：0.45×产品力 + 0.30×服务质量 + 0.15×信用 + 0.10×好评率 */
export function productScore(p: ProductWithFarm): number {
  return (
    0.45 * p.farmProductPower +
    0.3 * p.farmServiceQuality +
    0.15 * p.farmCreditValue +
    0.1 * p.farmReviewNorm
  );
}

export type SortKey = "default" | "power" | "distance" | "price" | "support";

export function sortProducts(items: ProductWithFarm[], key: SortKey = "default", order: "asc" | "desc" = "asc", month = new Date().getMonth() + 1): ProductWithFarm[] {
  if (key === "default" || key === "support") return sortProductsSeasonalFirst(items, month);
  if (key === "power") return [...items].sort((a, b) => b.farmProductPower - a.farmProductPower || productScore(b) - productScore(a));
  if (key === "distance") return [...items].sort((a, b) => a.farmDistanceKm - b.farmDistanceKm || productScore(b) - productScore(a));
  return [...items].sort((a, b) => (order === "asc" ? a.priceCents - b.priceCents : b.priceCents - a.priceCents) || productScore(b) - productScore(a));
}

/** 农场默认分（规划 §7.1）：0.35×社会贡献度 + 0.25×信用 + 0.25×产品力 + 0.15×好评率 */
export function farmScore(farm: Farm): number {
  return (
    0.35 * farm.socialContribution +
    0.25 * creditValue(farm.creditRating) +
    0.25 * farm.productPower +
    0.15 * reviewNorm(farm.reviewScoreOnline, farm.reviewScoreOffline)
  );
}

/** 店内固定排序（规划 §7.1）：0.40×时令 + 0.35×产品力 + 0.25×销量（近 30 天归一） */
export function sortProductsShopScore(items: ProductWithFarm[], month = new Date().getMonth() + 1): ProductWithFarm[] {
  const salesMax = Math.max(1, ...items.map((p) => p.sales));
  return [...items].sort((a, b) => {
    const score = (p: ProductWithFarm) =>
      0.4 * (inSeason(p.cat3, month) ? 1 : 0.5) + 0.35 * p.farmProductPower + 0.25 * Math.min(1, p.sales / salesMax);
    return score(b) - score(a);
  });
}

export function sortFarms(farms: Farm[], key: SortKey = "default", order: "asc" | "desc" = "asc"): Farm[] {
  if (key === "power") return [...farms].sort((a, b) => b.productPower - a.productPower || farmScore(b) - farmScore(a));
  if (key === "distance") return [...farms].sort((a, b) => a.distanceKm - b.distanceKm || farmScore(b) - farmScore(a));
  if (key === "price") {
    const minPrice = (farm: Farm) => {
      const prices = SHARES.filter((s) => s.farmId === farm.id).map((s) => s.priceCents);
      return prices.length ? Math.min(...prices) : Number.MAX_SAFE_INTEGER;
    };
    return [...farms].sort((a, b) => (order === "asc" ? minPrice(a) - minPrice(b) : minPrice(b) - minPrice(a)) || farmScore(b) - farmScore(a));
  }
  return [...farms].sort((a, b) => farmScore(b) - farmScore(a));
}

export function inSeason(cat3Name: string, month = new Date().getMonth() + 1): boolean {
  const found = findCat3(cat3Name);
  if (!found) return false;
  return found.cat3.seasonMonths.includes(month);
}

export function sortProductsSeasonalFirst(items: ProductWithFarm[], month = new Date().getMonth() + 1): ProductWithFarm[] {
  const seasonal = items.filter((p) => inSeason(p.cat3, month));
  const rest = items.filter((p) => !inSeason(p.cat3, month));
  const byScore = (a: ProductWithFarm, b: ProductWithFarm) => productScore(b) - productScore(a);
  return [...seasonal.sort(byScore), ...rest.sort(byScore)];
}

/** 首页/目录树：按市场统计供给，只保留有供给的二级分区（规划 §5.3 唯一隐藏条件） */
export function catalogTree(market: Market = "eco") {
  const counts = productCounts(market);
  const cat1 = CATEGORIES.map((c) => ({ id: c.id, name: c.name }));
  const categories = CATEGORIES.map((cat1Item) => {
    const children = cat1Item.children
      .map((cat2) => ({
        id: cat2.id,
        name: cat2.name,
        items: cat2.items.map((cat3) => ({
          name: cat3.name,
          seasonMonths: cat3.seasonMonths,
          count: counts[cat3.name] ?? 0,
        })),
      }))
      .filter((cat2) => cat2.items.some((item) => item.count > 0));
    const supply = children.reduce((sum, cat2) => sum + cat2.items.reduce((s, i) => s + i.count, 0), 0);
    return { id: cat1Item.id, name: cat1Item.name, supply, children };
  });
  return { cat1, categories };
}

/** P4 店铺目录：计数按本店在售商品统计，结构与 P1 完全一致（§6.4 规则 9） */
export function shopProductCounts(farmId: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of PRODUCTS) {
    if (p.farmId !== farmId) continue;
    counts[p.cat3] = (counts[p.cat3] ?? 0) + 1;
  }
  return counts;
}

export function shopCatalogTree(farmId: string): { categories: { id: string; name: string; supply: number; children: { id: string; name: string; items: { name: string; seasonMonths: number[]; count: number }[] }[] }[] } {
  const counts = shopProductCounts(farmId);
  const categories = CATEGORIES.map((cat1Item) => {
    const children = cat1Item.children
      .map((cat2) => ({
        id: cat2.id,
        name: cat2.name,
        items: cat2.items
          .map((cat3) => ({
            name: cat3.name,
            seasonMonths: cat3.seasonMonths,
            count: counts[cat3.name] ?? 0,
          }))
          // 店铺目录只保留本店真正上架过的三级目录：无供给不渲染（§5.3 唯一隐藏条件）
          .filter((item) => item.count > 0),
      }))
      .filter((cat2) => cat2.items.length > 0);
    const supply = children.reduce((sum, cat2) => sum + cat2.items.reduce((s, i) => s + i.count, 0), 0);
    return { id: cat1Item.id, name: cat1Item.name, supply, children };
  });
  return { categories };
}

export function catalogData(cat1Key: string | null | undefined, market: Market = "eco") {
  const tree = catalogTree(market);
  const target = cat1Key ? getCat1(cat1Key) : undefined;
  const matched = target ? tree.categories.find((c) => c.id === target.id) : undefined;
  return {
    cat1: tree.cat1,
    cat1Name: target?.name ?? null,
    sections: (matched?.children ?? []).map((c) => ({ cat2: c.name, cat2Id: c.id, items: c.items })),
    counts: productCounts(market),
    market,
  };
}

export function cat1Supply(market: Market = "eco"): Record<string, number> {
  const supply: Record<string, number> = {};
  for (const c of catalogTree(market).categories) supply[c.name] = c.supply;
  return supply;
}

export function nearbyFarms(limit = 5, market: Market = "eco"): Farm[] {
  return farmsForMarket(market)
    .slice()
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export { CATEGORIES, FARMS, PRODUCTS, SHARES };
export { findCat3, getCat1 } from "@/seed/catalog";
