import type { Order } from "@/lib/types";

export const COMMISSION_RATE_FIAT = 0.03;
export const COMMISSION_RATE_RICE = 0;

export type CommissionRow = {
  orderId: string;
  paidAt: number;
  farmId: string;
  farmName: string;
  channel: "rice" | "fiat";
  goodsCents: number;
  shippingFeeCents: number;
  baseCents: number;
  rate: number;
  commissionCents: number;
  status: string;
};

export function monthKeyOf(ts: number): string {
  const d = new Date(ts);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}

export function currentMonthKey(): string {
  return monthKeyOf(Date.now());
}

/** 佣金只对商品金额计算（运费不计基数）；法币段 3%，稻米段 0% */
export function commissionRows(orders: Order[], monthKey: string): CommissionRow[] {
  const rows: CommissionRow[] = [];
  for (const order of orders) {
    if (order.status !== "paid") continue;
    const paidAt = order.paidAt ?? order.createdAt;
    if (monthKeyOf(paidAt) !== monthKey) continue;
    const channel: "rice" | "fiat" = order.channel === "fiat" ? "fiat" : "rice";
    const rate = channel === "fiat" ? COMMISSION_RATE_FIAT : COMMISSION_RATE_RICE;
    const shippingTotal = order.shippingFeeCents ?? 0;
    const farmGroups = new Map<string, { farmName: string; goodsCents: number }>();
    for (const item of order.items) {
      const g = farmGroups.get(item.farmId) ?? { farmName: item.farmName, goodsCents: 0 };
      g.goodsCents += item.priceCents * item.qty;
      farmGroups.set(item.farmId, g);
    }
    const goodsTotal = Array.from(farmGroups.values()).reduce((s, g) => s + g.goodsCents, 0) || 1;
    for (const [farmId, g] of farmGroups) {
      const shippingShare = Math.round((shippingTotal * g.goodsCents) / goodsTotal);
      const baseCents = g.goodsCents;
      rows.push({
        orderId: order.id,
        paidAt,
        farmId,
        farmName: g.farmName,
        channel,
        goodsCents: g.goodsCents,
        shippingFeeCents: shippingShare,
        baseCents,
        rate,
        commissionCents: Math.round(baseCents * rate),
        status: order.fulfillment?.status ?? "pending",
      });
    }
  }
  return rows.sort((a, b) => b.paidAt - a.paidAt);
}

export function commissionTotals(rows: CommissionRow[]) {
  return {
    rows: rows.length,
    goodsCents: rows.reduce((s, r) => s + r.goodsCents, 0),
    shippingFeeCents: rows.reduce((s, r) => s + r.shippingFeeCents, 0),
    fiatBaseCents: rows.filter((r) => r.channel === "fiat").reduce((s, r) => s + r.baseCents, 0),
    riceBaseCents: rows.filter((r) => r.channel === "rice").reduce((s, r) => s + r.baseCents, 0),
    commissionCents: rows.reduce((s, r) => s + r.commissionCents, 0),
  };
}

export function commissionCsv(rows: CommissionRow[]): string {
  const header = ["订单号", "支付时间", "农场", "渠道", "商品金额（分）", "运费（分）", "佣金基数（分）", "佣金率", "佣金（分）", "履约状态"];
  const lines = rows.map((r) => [
    r.orderId,
    new Date(r.paidAt).toISOString(),
    r.farmName,
    r.channel === "fiat" ? "法币" : "稻米",
    String(r.goodsCents),
    String(r.shippingFeeCents),
    String(r.baseCents),
    (r.rate * 100).toFixed(0) + "%",
    String(r.commissionCents),
    r.status,
  ]);
  return "\uFEFF" + [header, ...lines].map((cols) => cols.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n") + "\r\n";
}
