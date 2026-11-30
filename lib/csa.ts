import { CSA_DEFAULT_LIMIT, CSA_QUOTA_CONFIG } from "@/seed/csa";
import { readDb } from "@/lib/db";

export type CsaShareState = {
  /** 该农场份额的销售上限（份） */
  limit: number;
  /** 已认购份数（演示基线 + 已支付份额订单） */
  sold: number;
  remaining: number;
  /** 达到上限 → P2 卡片标记并后移（规划 §6.2 ②） */
  limited: boolean;
};

/** 已支付订单中的份额件数：份额与普通商品分别计数（规划 §7.3） */
function paidShareQty(farmId: string): number {
  try {
    const db = readDb();
    let qty = 0;
    for (const order of db.orders) {
      if (order.status !== "paid") continue;
      for (const item of order.items) {
        if (item.kind === "share" && item.farmId === farmId) qty += item.qty;
      }
    }
    return qty;
  } catch {
    return 0;
  }
}

export function csaStateOf(farmId: string): CsaShareState {
  const seed = CSA_QUOTA_CONFIG[farmId];
  const limit = Math.max(1, seed?.limit ?? CSA_DEFAULT_LIMIT);
  const sold = Math.max(0, (seed?.sold ?? 0) + paidShareQty(farmId));
  const remaining = Math.max(0, limit - sold);
  return { limit, sold: Math.min(sold, limit), remaining, limited: remaining <= 0 };
}

/** 受限项一律排在未受限项之后（硬性规则先于所有软性打分，规划 §7.1） */
export function partitionLimited<T>(rows: T[], isLimited: (row: T) => boolean): T[] {
  return [...rows.filter((row) => !isLimited(row)), ...rows.filter((row) => isLimited(row))];
}
