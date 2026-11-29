"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CheckoutSteps from "@/components/CheckoutSteps";
import { PageSkeleton } from "@/components/Skeleton";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import {
  clearCart,
  getCart,
  onCartChanged,
  removeFromCart,
  riceOf,
  updateQty,
  yuan,
  type CartLine,
} from "@/lib/cart";
import type { ProductData } from "@/components/types";

export default function CartPage() {
  const [products, setProducts] = useState<ProductData[]>([]);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [quote, setQuote] = useState<{ goodsCents: number; shippingFeeCents: number; totalCents: number; lines: { farmId: string; farmName: string; goodsCents: number; shippingCents: number; leadTimeDays: number }[] } | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLines(getCart());
    fetch("/api/products?withShares=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setProducts(j?.data?.items ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoaded(true));
    return onCartChanged(() => setLines(getCart()));
  }, []);

  useEffect(() => {
    if (lines.length === 0) return;
    let cancelled = false;
    fetch("/api/shipping/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: lines.map((l) => ({ productId: l.productId, qty: l.qty })) }),
    })
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled && j?.ok) setQuote(j.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [lines]);

  const rows = lines
    .map((line) => ({ line, product: products.find((p) => p.id === line.productId) }))
    .filter((row): row is { line: CartLine; product: ProductData } => Boolean(row.product));
  const goodsCents = rows.reduce((sum, row) => sum + row.product.priceCents * row.line.qty, 0);
  const shippingFeeCents = quote?.shippingFeeCents ?? 0;
  const totalCents = goodsCents + shippingFeeCents;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <h1 className="mb-2 text-[32px] font-semibold text-[#23272E]">购物车</h1>
      <CheckoutSteps current={1} />
      {!loaded ? (
        <div className="eco-card py-16 text-center text-sm text-[#767C85]">加载中…</div>
      ) : rows.length === 0 ? (
        <div>
          <div className="eco-card py-14 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#FBF8F2] text-2xl">🛒</div>
            <p className="text-sm text-[#5F6672]">购物车还是空的，去挑点当季好菜吧。</p>
            <div className="mt-4 flex justify-center gap-2">
              <Link href="/" className="eco-btn eco-btn-primary">去首页逛逛</Link>
              <Link href="/csa" className="eco-btn eco-btn-ghost">看看份额农园</Link>
            </div>
          </div>
          {products.length > 0 ? (
            <div className="mt-6">
              <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">大家都在买</h2>
              <div className="grid grid-cols-4 gap-4">
                {products.filter((p) => p.kind !== "share").slice(0, 4).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex items-start gap-4">
          <div className="eco-card min-w-0 flex-1">
            <div className="grid grid-cols-[auto_1fr_100px_140px_100px_80px] items-center gap-3 border-b border-[#f0ece2] px-4 py-2 text-xs text-[#767C85]">
              <span>商品</span>
              <span />
              <span className="text-right">单价</span>
              <span className="text-center">数量</span>
              <span className="text-right">小计</span>
              <span className="text-right">操作</span>
            </div>
            {rows.map(({ line, product }) => (
              <div key={line.productId} className="grid grid-cols-[auto_1fr_100px_140px_100px_80px] items-center gap-3 border-b border-[#f5f0e6] px-4 py-3 last:border-b-0">
                <ProductArt id={product.id} name={product.title} cat3={product.cat3} size={56} />
                <div className="min-w-0">
                  <Link href={product.kind === "share" ? "/shares/" + product.id : "/shop/" + product.farmId} className="line-clamp-1 text-sm text-[#23272E] hover:text-[#2F7D4F]">
                    {product.title}
                  </Link>
                  <div className="text-xs text-[#767C85]">{product.farmName} · {product.unit}</div>
                </div>
                <div className="text-right text-sm">¥{yuan(product.priceCents)}</div>
                <div className="flex items-center justify-center gap-1">
                  {product.kind === "share" ? (
                    <span className="rounded bg-[#f7efe3] px-2 py-0.5 text-xs text-[#8C6A48]">份额 ×1</span>
                  ) : (
                    <>
                      <button type="button" className="h-6 w-6 rounded border border-[#d8d2c6]" onClick={() => updateQty(line.productId, line.qty - 1)}>-</button>
                      <span className="w-8 text-center text-sm">{line.qty}</span>
                      <button type="button" className="h-6 w-6 rounded border border-[#d8d2c6]" onClick={() => updateQty(line.productId, line.qty + 1)}>+</button>
                    </>
                  )}
                </div>
                <div className="text-right text-sm font-medium text-[#2F7D4F]">¥{yuan(product.priceCents * line.qty)}</div>
                <div className="text-right">
                  <button type="button" className="text-xs text-[#767C85] hover:text-[#c0392b]" onClick={() => removeFromCart(line.productId)}>删除</button>
                </div>
              </div>
            ))}
            <div className="flex justify-between px-4 py-3">
              <button type="button" className="text-xs text-[#767C85] hover:text-[#c0392b]" onClick={() => clearCart()}>清空购物车</button>
              <Link href="/" className="text-xs text-[#2F7D4F] hover:underline">继续选购 ›</Link>
            </div>
          </div>

          <aside className="eco-card w-[280px] shrink-0 p-4">
            <div className="mb-3 text-sm font-semibold">结算信息</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#5F6672]">商品件数</span><span>{rows.reduce((s, r) => s + r.line.qty, 0)}</span></div>
              <div className="flex justify-between"><span className="text-[#5F6672]">商品金额</span><span>¥{yuan(goodsCents)}</span></div>
              <div className="flex justify-between"><span className="text-[#5F6672]">运费（估算）</span><span>¥{yuan(shippingFeeCents)}</span></div>
              <div className="eco-divider my-2" />
              <div className="flex items-baseline justify-between">
                <span className="text-[#5F6672]">应付</span>
                <span className="text-xl font-semibold text-[#2F7D4F]">¥{yuan(totalCents)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#8C6A48]"><span>应付稻米（1 元 = 10 稻米）</span><span>{riceOf(totalCents)} 稻米</span></div>
            </div>
            <Link href="/checkout" className="eco-btn eco-btn-primary mt-4 w-full">去结算</Link>
          </aside>
        </div>
      )}
      {loaded && products.length > 0 && rows.length > 0 ? (
        <div className="mt-6">
          <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">你可能还需要</h2>
          <div className="grid grid-cols-4 gap-4">
            {products
              .filter((p) => !rows.some((row) => row.product.id === p.id) && p.kind !== "share")
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
