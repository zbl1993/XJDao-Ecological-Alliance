import { CATEGORIES, findCat3, getCat1 } from "@/seed/catalog";
import { FARMS, PRODUCTS, SHARES } from "@/seed/content";
import type { Farm, Product } from "@/lib/types";

export type ProductWithFarm = Product & { farmName: string; farmCity: string };

export function getFarm(id: string): Farm | undefined {
  return FARMS.find((f) => f.id === id);
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function withFarm(p: Product): ProductWithFarm {
  const farm = getFarm(p.farmId);
  return { ...p, farmName: farm?.name ?? "未知农场", farmCity: farm?.city ?? "" };
}

export function productCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of PRODUCTS) counts[p.cat3] = (counts[p.cat3] ?? 0) + 1;
  return counts;
}

export function productsByCat3(cat3: string): ProductWithFarm[] {
  return PRODUCTS.filter((p) => p.cat3 === cat3).map(withFarm);
}

export function productsOfFarm(farmId: string): ProductWithFarm[] {
  return PRODUCTS.filter((p) => p.farmId === farmId).map(withFarm);
}

export function farmsWithShares(): Farm[] {
  const ids = new Set(SHARES.map((s) => s.farmId));
  return FARMS.filter((f) => f.csa && ids.has(f.id));
}

export function sharesOfFarm(farmId: string) {
  return SHARES.filter((s) => s.farmId === farmId);
}

export function productScore(p: Product): number {
  return p.rating * 20 + p.sales * 0.05;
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

export function catalogData(cat1Key?: string | null) {
  const cat1List = CATEGORIES.map((c) => ({ id: c.id, name: c.name }));
  const target = cat1Key ? getCat1(cat1Key) : undefined;
  const counts = productCounts();
  const sections = (target?.children ?? []).map((cat2) => ({
    cat2: cat2.name,
    cat2Id: cat2.id,
    items: cat2.items.map((cat3) => ({
      cat3: cat3.id,
      name: cat3.name,
      count: counts[cat3.name] ?? 0,
      seasonMonths: cat3.seasonMonths,
    })),
  }));
  return { cat1: cat1List, cat1Name: target?.name ?? null, sections, counts };
}

export function nearbyFarms(limit = 5): Farm[] {
  return [...FARMS].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
}

export { CATEGORIES, FARMS, PRODUCTS, SHARES };
export { findCat3, getCat1 } from "@/seed/catalog";
