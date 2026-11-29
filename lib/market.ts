import type { NextRequest } from "next/server";
import type { Farm, FarmOverride } from "@/lib/types";
import { FARMS, PRODUCTS } from "@/seed/content";
import { readDb } from "@/lib/db";
import type { FarmCertification } from "@/lib/types";

export type Market = "eco" | "rural";

export const MARKET_COOKIE = "market";

let overridesApplied = false;

/** 把 db.farmOverrides（认证审核结果、市场切换）合并进内存种子；
 *  页面/接口在每次请求的关键入口调用 ensureFarmOverrides()，改完后调用 syncFarmOverrides() 立即生效。 */
export function syncFarmOverrides(): void {
  try {
    const db = readDb();
    for (const override of db.farmOverrides ?? []) {
      const farm = FARMS.find((f) => f.id === override.farmId);
      if (!farm) continue;
      if (override.marketChoice === "eco" || override.marketChoice === "rural") {
        farm.marketChoice = override.marketChoice;
      }
      if (Array.isArray(override.certifications)) {
        farm.certifications = override.certifications as FarmCertification[];
      }
      farm.market = effectiveMarket(farm);
    }
  } catch {
    /* 首次启动 db 尚未建立时忽略 */
  }
  overridesApplied = true;
}

export function ensureFarmOverrides(): void {
  if (!overridesApplied) syncFarmOverrides();
}

/** 生态市场准入：持有效认证（联盟参与式认证 / 国家认可认证），未过期且审核通过 */
export function canEco(farm: Farm, now: number = Date.now()): boolean {
  return farm.certifications.some((c) => c.status === "approved" && new Date(c.validTo).getTime() >= now);
}

/** 有效市场：无证只能农家；有证按商户选择（二选一） */
export function effectiveMarket(farm: Farm): Market {
  if (!canEco(farm)) return "rural";
  return farm.marketChoice === "rural" ? "rural" : "eco";
}

export function farmsForMarket(market: Market): Farm[] {
  ensureFarmOverrides();
  return FARMS.filter((f) => effectiveMarket(f) === market);
}

export function productsForMarket(market: Market) {
  const ids = new Set(farmsForMarket(market).map((f) => f.id));
  return PRODUCTS.filter((p) => ids.has(p.farmId));
}

export function updateFarmOverride(farmId: string, patch: Partial<FarmOverride>): void {
  // 由 API 在 mutate 内调用：写 db 后同步内存种子
  const farm = FARMS.find((f) => f.id === farmId);
  if (!farm) return;
  if (patch.marketChoice) farm.marketChoice = patch.marketChoice;
  if (patch.certifications) farm.certifications = patch.certifications;
  farm.market = effectiveMarket(farm);
}

export function marketLabel(market: Market): string {
  return market === "eco" ? "生态产品" : "农家产品";
}

export function marketShort(market: Market): string {
  return market === "eco" ? "生态" : "农家";
}

export function marketNotice(market: Market): string {
  return market === "eco"
    ? "生态市场：入驻农场均持有效的联盟参与式认证（联盟内规，非国家认证），可在《社区与商户规范》查看认证规则。"
    : "农家市场：未经认证的持照农家自产商品，平台做资质审核但不宣称认证；CSA 份额与生态认证不适用于本市场。";
}

function normalize(raw: string | null | undefined): Market | null {
  return raw === "eco" || raw === "rural" ? raw : null;
}

/** 服务端组件：优先 URL ?market=，其次 cookie 记住的上次选择 */
export async function resolveMarket(searchParams?: { market?: string | string[] }): Promise<Market> {
  const raw = Array.isArray(searchParams?.market) ? searchParams?.market[0] : searchParams?.market;
  const fromUrl = normalize(raw ?? null);
  if (fromUrl) return fromUrl;
  try {
    const { cookies } = await import("next/headers");
    const store = await cookies();
    return normalize(store.get(MARKET_COOKIE)?.value) ?? "eco";
  } catch {
    return "eco";
  }
}

/** 路由处理器：URL 参数优先，其次 cookie */
export function marketFromRequest(req: NextRequest): Market {
  return (
    normalize(req.nextUrl.searchParams.get("market")) ??
    normalize(req.cookies.get(MARKET_COOKIE)?.value) ??
    "eco"
  );
}
