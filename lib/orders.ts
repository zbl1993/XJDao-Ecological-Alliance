import type { OrderItem } from "@/lib/types";
import { FARMS, PRODUCTS, SHARES } from "@/seed/content";

export type CartLine = { productId: string; qty: number };

export type BuildResult =
  | { ok: true; items: OrderItem[]; amountCents: number }
  | { ok: false; code: "empty_cart" | "unknown_product" | "bad_qty" | "amount_too_small" };

export function buildOrderItems(lines: unknown): BuildResult {
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, code: "empty_cart" };
  if (lines.length > 50) return { ok: false, code: "bad_qty" };
  const items: OrderItem[] = [];
  let amountCents = 0;
  for (const raw of lines) {
    const line = raw as CartLine;
    const share = SHARES.find((s) => s.id === line?.productId);
    if (share) {
      const qty = Math.floor(Number(line?.qty));
      if (!Number.isFinite(qty) || qty !== 1) return { ok: false, code: "bad_qty" };
      const farm = FARMS.find((f) => f.id === share.farmId);
      items.push({
        kind: "share",
        productId: share.id,
        title: share.name,
        priceCents: share.priceCents,
        qty: 1,
        unit: "份额",
        farmId: share.farmId,
        farmName: farm?.name ?? "未知农场",
        cat3: "CSA份额",
      });
      amountCents += share.priceCents;
      continue;
    }
    const product = PRODUCTS.find((p) => p.id === line?.productId);
    if (!product) return { ok: false, code: "unknown_product" };
    const qty = Math.floor(Number(line?.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) return { ok: false, code: "bad_qty" };
    const farm = FARMS.find((f) => f.id === product.farmId);
    items.push({
      kind: "product",
      productId: product.id,
      title: product.title,
      priceCents: product.priceCents,
      qty,
      unit: product.unit,
      farmId: product.farmId,
      farmName: farm?.name ?? "未知农场",
      cat3: product.cat3,
    });
    amountCents += product.priceCents * qty;
  }
  if (!Number.isInteger(amountCents) || amountCents < 10) return { ok: false, code: "amount_too_small" };
  return { ok: true, items, amountCents };
}

/** 1 元 = 10 稻米，必须返回字符串整数 */
export function amountRiceFor(amountCents: number): string {
  return String(Math.floor(amountCents / 10));
}
