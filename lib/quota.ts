import { readDb } from "@/lib/db";
import type { Order } from "@/lib/types";
import { LIMITED_MESSAGE, quotaLimitFor } from "@/seed/quota";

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

/** 已用额度：只统计已支付订单（未支付/取消不占额）；份额单独计数，不与商品混算 */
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

export function quotaInfoFor(farmId: string, cat3: string, used: Map<string, number>): QuotaInfo {
  const quotaLimit = quotaLimitFor(farmId, cat3);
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
  const used = computeQuotaUsed(readDb().orders);
  return items.map((item) => ({
    ...item,
    ...(item.kind === "share"
      ? { quotaLimit: 999, quotaUsed: 0, quotaRemaining: 999, quotaState: "ON_SALE" as QuotaState }
      : quotaInfoFor(item.farmId, item.cat3, used)),
  }));
}

/** 下单前额度校验：任一商品行超出剩余额度则拒绝 */
export function checkQuotaForOrder(items: { kind?: string; farmId: string; cat3: string; qty: number }[]): { ok: true } | { ok: false; message: string } {
  const used = computeQuotaUsed(readDb().orders);
  for (const item of items) {
    if (item.kind === "share") continue;
    const info = quotaInfoFor(item.farmId, item.cat3, used);
    if (info.quotaRemaining < item.qty) {
      return { ok: false, message: "「" + item.cat3 + "」" + LIMITED_MESSAGE + "（剩余 " + info.quotaRemaining + " 件）" };
    }
  }
  return { ok: true };
}
