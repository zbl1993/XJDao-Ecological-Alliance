import { readDb } from "@/lib/db";
import type { Db, Order, OrderItem, QuotaRule, QuotaUsage } from "@/lib/types";
import { DEFAULT_QUOTA_LIMIT, LIMITED_MESSAGE } from "@/seed/quota";

export type QuotaState = "ON_SALE" | "NEAR_LIMIT" | "LIMITED";

export type QuotaInfo = {
  quotaLimit: number;
  quotaUsed: number;
  quotaRemaining: number;
  quotaState: QuotaState;
  quotaMessage?: string;
};

export const QUOTA_BLOCK_MESSAGE = LIMITED_MESSAGE;

function keyOf(farmId: string, cat3: string): string {
  return farmId + "|" + cat3;
}

export function quotaLimitFor(rules: QuotaRule[], farmId: string, cat3: string): number {
  return rules.find((r) => r.farmId === farmId && r.cat3 === cat3 && r.period === "lifetime")?.limit ?? DEFAULT_QUOTA_LIMIT;
}

/** 已用额度：以已支付订单为唯一事实来源（未支付/取消不占额；份额单独计数） */
export function computeQuotaUsed(orders: Order[]): Map<string, number> {
  const used = new Map<string, number>();
  for (const order of orders) {
    if (order.status !== "paid") continue;
    for (const item of order.items) {
      if (item.kind === "share") continue;
      const key = keyOf(item.farmId, item.cat3);
      used.set(key, (used.get(key) ?? 0) + item.qty);
    }
  }
  return used;
}

export function quotaInfoFor(rules: QuotaRule[], farmId: string, cat3: string, used: Map<string, number>): QuotaInfo {
  const quotaLimit = quotaLimitFor(rules, farmId, cat3);
  const quotaUsed = used.get(keyOf(farmId, cat3)) ?? 0;
  const quotaRemaining = Math.max(0, quotaLimit - quotaUsed);
  const threshold = Math.max(1, Math.floor(quotaLimit * 0.1));
  const quotaState: QuotaState = quotaRemaining <= 0 ? "LIMITED" : quotaRemaining <= threshold ? "NEAR_LIMIT" : "ON_SALE";
  return {
    quotaLimit,
    quotaUsed,
    quotaRemaining,
    quotaState,
    quotaMessage: quotaState === "LIMITED" ? LIMITED_MESSAGE : quotaState === "NEAR_LIMIT" ? "仅剩少量" : undefined,
  };
}

/** 每个请求调用一次：读 db 一次，返回带额度状态的商品列表 */
export function withQuota<T extends { farmId: string; cat3: string; kind?: string }>(items: T[]): (T & QuotaInfo)[] {
  const db = readDb();
  const used = computeQuotaUsed(db.orders);
  return items.map((item) => ({
    ...item,
    ...(item.kind === "share"
      ? { quotaLimit: 999, quotaUsed: 0, quotaRemaining: 999, quotaState: "ON_SALE" as QuotaState }
      : quotaInfoFor(db.quotaRules, item.farmId, item.cat3, used)),
  }));
}

/** 下单前额度校验：任一商品行超出剩余额度则拒绝 */
export function checkQuotaForOrder(items: { kind?: string; farmId: string; cat3: string; qty: number }[]): { ok: true } | { ok: false; message: string } {
  const db = readDb();
  const used = computeQuotaUsed(db.orders);
  for (const item of items) {
    if (item.kind === "share") continue;
    const info = quotaInfoFor(db.quotaRules, item.farmId, item.cat3, used);
    if (info.quotaRemaining < item.qty) {
      return { ok: false, message: "「" + item.cat3 + "」" + LIMITED_MESSAGE + "（剩余 " + info.quotaRemaining + " 件）" };
    }
  }
  return { ok: true };
}

/** 在已打开的事务 db 上累计额度用量（支付成功时调用，keep quotaUsages 与订单镜像一致）。 */
export function recordQuotaUsage(db: Db, items: OrderItem[], at: number): void {
  for (const item of items) {
    if (item.kind === "share") continue;
    const found = db.quotaUsages.find(
      (u: QuotaUsage) => u.farmId === item.farmId && u.cat3 === item.cat3 && u.periodKey === "all",
    );
    if (found) {
      found.used += item.qty;
      found.updatedAt = at;
    } else {
      db.quotaUsages.push({
        id: "qu_" + item.farmId + "_" + item.cat3 + "_all",
        farmId: item.farmId,
        cat3: item.cat3,
        periodKey: "all",
        used: item.qty,
        updatedAt: at,
      });
    }
  }
}

/** 管理端视图：规则 + 镜像用量 + 由订单实时计算的用量，便于对账。 */
export function quotaOverview(): {
  rules: QuotaRule[];
  usages: QuotaUsage[];
  fromOrders: { farmId: string; cat3: string; used: number }[];
} {
  const db = readDb();
  const used = computeQuotaUsed(db.orders);
  return {
    rules: db.quotaRules,
    usages: db.quotaUsages,
    fromOrders: Array.from(used.entries()).map(([key, count]) => {
      const [farmId, cat3] = key.split("|");
      return { farmId, cat3, used: count };
    }),
  };
}
