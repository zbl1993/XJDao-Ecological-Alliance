import { FARMS } from "@/seed/content";
import type { ShippingLine } from "@/lib/types";

export const DEFAULT_ADDRESS = { province: "云南", city: "大理", district: "大理市" };

export type ShipQuoteResult = { lines: ShippingLine[]; goodsCents: number; shippingFeeCents: number; totalCents: number };

/** 按农场拆子订单分别计算运费（云南首件 8 元，满 99 包邮；其余地区 12 元，满 199 包邮） */
export function quoteShipping(items: { farmId: string; priceCents: number; qty: number }[], address = DEFAULT_ADDRESS): ShipQuoteResult {
  const groups = new Map<string, { goodsCents: number; qty: number }>();
  for (const item of items) {
    const current = groups.get(item.farmId) ?? { goodsCents: 0, qty: 0 };
    current.goodsCents += item.priceCents * item.qty;
    current.qty += item.qty;
    groups.set(item.farmId, current);
  }
  const lines: ShippingLine[] = [];
  for (const [farmId, group] of groups) {
    const farm = FARMS.find((f) => f.id === farmId);
    const rules = farm?.shippingRules ?? [];
    const rule = rules.find((r) => r.region === address.province) ?? rules.find((r) => r.region === "*");
    const free = rule ? group.goodsCents >= rule.freeOverCents : true;
    const fee = !rule || free ? 0 : rule.firstCents + Math.max(0, group.qty - 1) * rule.additionalCents;
    lines.push({
      farmId,
      farmName: farm?.name ?? "未知农场",
      goodsCents: group.goodsCents,
      shippingCents: fee,
      leadTimeDays: farm?.delivery.leadTimeDays ?? 3,
      modes: farm?.delivery.modes ?? [],
    });
  }
  const goodsCents = lines.reduce((s, l) => s + l.goodsCents, 0);
  const shippingFeeCents = lines.reduce((s, l) => s + l.shippingCents, 0);
  return { lines, goodsCents, shippingFeeCents, totalCents: goodsCents + shippingFeeCents };
}

/** 订单行报价：份额运费含在份额价内，普通商品按农场拆单计运费 */
export function quoteOrderItems(items: { kind?: string; farmId: string; priceCents: number; qty: number }[]): ShipQuoteResult {
  const productItems = items.filter((item) => item.kind !== "share");
  const shareGoodsCents = items.filter((item) => item.kind === "share").reduce((sum, item) => sum + item.priceCents * item.qty, 0);
  const quote = quoteShipping(productItems);
  const goodsCents = quote.goodsCents + shareGoodsCents;
  return { ...quote, goodsCents, totalCents: goodsCents + quote.shippingFeeCents };
}
