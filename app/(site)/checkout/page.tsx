"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CheckoutSteps from "@/components/CheckoutSteps";
import { PageSkeleton } from "@/components/Skeleton";
import ProductArt from "@/components/ProductArt";
import { getCart, riceOf, yuan, type CartLine } from "@/lib/cart";
import type { ProductData } from "@/components/types";

type MeData = { handle: string; sub: string } | null;

export default function CheckoutPage() {
  const [me, setMe] = useState<MeData>(null);
  const [anon, setAnon] = useState(false);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [quote, setQuote] = useState<{ goodsCents: number; shippingFeeCents: number; totalCents: number; lines: { farmId: string; farmName: string; goodsCents: number; shippingCents: number; leadTimeDays: number }[] } | null>(null);
  const [payWith, setPayWith] = useState<"rice" | "fiat">("rice");
  const [addresses, setAddresses] = useState<{ id: string; receiverName: string; phone: string; province: string; city: string; district: string; detail: string; isDefault: boolean }[]>([]);
  const [addressId, setAddressId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLines(getCart());
    fetch("/api/me", { cache: "no-store" }).then(async (r) => {
      if (r.ok) {
        const j = await r.json();
        setMe(j?.data ?? null);
      } else {
        setAnon(true);
      }
    }).catch(() => setAnon(true));
    fetch("/api/products?withShares=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setProducts(j?.data?.items ?? []))
      .catch(() => setProducts([]));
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

  const hasShare = rows.some((row) => row.product.kind === "share");

  useEffect(() => {
    fetch("/api/addresses", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const rows = j?.data?.addresses ?? [];
        setAddresses(rows);
        const def = rows.find((a: { isDefault: boolean }) => a.isDefault) ?? rows[0];
        if (def) setAddressId(def.id);
      })
      .catch(() => setAddresses([]));
  }, []);

  async function submit() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      let shareAgreed = false;
      try {
        shareAgreed = Boolean(window.localStorage.getItem("eco_share_agreement_v1"));
      } catch {
        shareAgreed = false;
      }
      if (hasShare && !shareAgreed) {
        setError("请先回到份额详情页勾选份额电子协议，再结算");
        setSubmitting(false);
        return;
      }
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
          payWith,
          agreed: true,
          shareAgreed: hasShare ? shareAgreed : undefined,
          addressId: addressId || undefined,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.status === 401) {
        setAnon(true);
        return;
      }
      if (json?.ok && json.data?.redirectUrl) {
        window.location.href = json.data.redirectUrl;
        return;
      }
      if (json?.ok && json.data?.paid) {
        window.location.href = "/order/" + json.data.orderId;
        return;
      }
      setError(json?.error?.message || "下单失败，请重试");
    } catch {
      setError("网络异常，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  if (anon) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-16">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">请先登录再结算</h1>
          <p className="mt-2 text-sm text-[#5F6672]">未登录时直接去结算会被引导到乡建DAO 登录，这是演示的登录态边界（D2 第 1 步）。</p>
          <a href="/api/auth/start?next=%2Fcheckout" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
          <Link href="/cart" className="eco-btn eco-btn-ghost ml-2 mt-6">返回购物车</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <h1 className="mb-2 text-[32px] font-semibold text-[#23272E]">结算</h1>
      <CheckoutSteps current={2} />
      {rows.length === 0 ? (
        <div className="eco-card py-16 text-center">
          <p className="text-sm text-[#5F6672]">购物车为空，无法结算</p>
          <Link href="/" className="eco-btn eco-btn-primary mt-4">去首页选购</Link>
        </div>
      ) : (
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1 space-y-4">
            <div className="eco-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">收货信息</h2>
                <span className="text-xs text-[#8a8378]">{addresses.length > 0 ? "地址簿 · 可切换" : "未保存地址 · 使用演示地址"}</span>
              </div>
              {addresses.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {addresses.map((a) => {
                    const active = addressId === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setAddressId(a.id)}
                        className={
                          "rounded-xl border p-3 text-left text-sm transition " +
                          (active ? "border-[#2F7D4F] bg-[#F3F8F4] ring-2 ring-[#2F7D4F]/15" : "border-[#e5dfd2] bg-white hover:border-[#c9c2b2]")
                        }
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#23272E]">{a.receiverName}</span>
                          <span className="text-xs text-[#7a746a]">{a.phone}</span>
                          {a.isDefault ? <span className="rounded-full bg-[#EAF3EE] px-1.5 py-0.5 text-[10px] text-[#2F7D4F]">默认</span> : null}
                        </div>
                        <div className="mt-1 text-xs leading-5 text-[#5F6672]">
                          {a.province} {a.city} {a.district} · {a.detail}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3 text-sm text-[#5F6672]">
                  <div>收货人：阿荣</div>
                  <div>手机号：138****0000</div>
                  <div>地区：云南省 大理市</div>
                  <div className="col-span-3">详细地址：大理市古城区人民路 88 号（演示地址，不会真实发货）</div>
                </div>
              )}
            </div>

            <div className="eco-card p-4">
              <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">商品清单</h2>
              {rows.map(({ line, product }) => (
                <div key={line.productId} className="flex items-center gap-3 border-b border-[#f5f0e6] py-2 last:border-b-0">
                  <ProductArt id={product.id} name={product.title} cat3={product.cat3} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm">{product.title}</div>
                    <div className="text-xs text-[#767C85]">{product.farmName} · {product.unit}</div>
                  </div>
                  <div className="text-sm text-[#5F6672]">{product.kind === "share" ? "份额 ×1" : "×" + line.qty}</div>
                  <div className="w-24 text-right text-sm">¥{yuan(product.priceCents * line.qty)}</div>
                </div>
              ))}
              <div className="mt-3 rounded bg-[#FBF8F2] px-3 py-2 text-xs text-[#5F6672]">
                <div className="mb-1 font-medium text-[#23272E]">按农场拆单与运费（云南首件 8 元、满 99 包邮）</div>
                {(quote?.lines ?? []).map((l) => (
                  <div key={l.farmId} className="flex justify-between">
                    <span>{l.farmName} · 商品 ¥{yuan(l.goodsCents)} · 预计 {l.leadTimeDays} 天送达</span>
                    <span>运费 ¥{yuan(l.shippingCents)}</span>
                  </div>
                ))}
                {(quote?.lines ?? []).length === 0 ? <div>正在计算运费…</div> : null}
              </div>
              <div className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-[#5F6672]">商品金额</span><span>¥{yuan(goodsCents)}</span></div>
                <div className="flex justify-between"><span className="text-[#5F6672]">运费</span><span>¥{yuan(shippingFeeCents)}</span></div>
                <div className="flex justify-between font-medium"><span>应付</span><span className="text-[#2F7D4F]">¥{yuan(totalCents)}</span></div>
              </div>
            </div>
          </div>

          <aside className="eco-card sticky top-4 w-[320px] shrink-0 p-4">
            <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">支付方式</h2>
            <div className="space-y-2">
              {[
                { key: "rice" as const, title: "稻米支付", sub: "1 元 = 10 稻米", desc: "乡建DAO 积分全额抵扣；稻米段免佣，演示环境不涉及真实资金。" },
                { key: "fiat" as const, title: "法币支付（演示 mock）", sub: "微信 / 支付宝 / 数字人民币", desc: "演示通道：立即标记已支付；平台按商品金额收 3% 服务费。" },
              ].map((option) => {
                const active = payWith === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setPayWith(option.key)}
                    className={
                      "w-full rounded-xl border p-3.5 text-left transition " +
                      (active ? "border-[#2F7D4F] bg-[#F3F8F4] ring-2 ring-[#2F7D4F]/15" : "border-[#e5dfd2] bg-white hover:border-[#c9c2b2]")
                    }
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={
                          "flex h-4 w-4 items-center justify-center rounded-full border " +
                          (active ? "border-[#2F7D4F] bg-[#2F7D4F]" : "border-[#c9c2b2] bg-white")
                        }
                      >
                        {active ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                      </span>
                      <span className="text-sm font-medium text-[#23272E]">{option.title}</span>
                      <span className="text-xs text-[#8C6A48]">{option.sub}</span>
                    </span>
                    <span className="mt-1 block pl-6 text-xs leading-5 text-[#5F6672]">{option.desc}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-sm text-[#5F6672]">应付稻米</span>
              <span className="text-xl font-semibold text-[#2F7D4F]">{riceOf(totalCents)} 稻米</span>
            </div>
            <div className="mt-1 flex justify-between text-xs text-[#8C6A48]">
              <span>应付金额</span><span>¥{yuan(totalCents)}</span>
            </div>
            <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-lg border border-[#f0ece2] bg-[#FBF8F2] px-3 py-2.5 text-xs leading-5 text-[#5F6672]">
              <input type="checkbox" className="mt-1 h-3.5 w-3.5 accent-[#2F7D4F]" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>
                我已阅读并同意
                <Link href="/legal/terms" className="mx-0.5 text-[#2F7D4F] hover:underline">《用户协议》</Link>
                <Link href="/legal/privacy" className="mx-0.5 text-[#2F7D4F] hover:underline">《隐私政策》</Link>
                <Link href="/legal/trade" className="mx-0.5 text-[#2F7D4F] hover:underline">《交易规则》</Link>
                ，并知悉生鲜商品的退换货规则。
              </span>
            </label>
            {error ? <div className="mt-3 rounded bg-[#fdecea] px-3 py-2 text-xs text-[#c0392b]">{error}</div> : null}
            <button
              type="button"
              disabled={submitting || !agreed}
              title={!agreed ? "请先勾选协议" : undefined}
              className={
                "mt-4 w-full rounded-xl py-3 text-sm font-semibold transition " +
                (agreed && !submitting
                  ? "bg-[#2F7D4F] text-white shadow-[0_8px_20px_rgba(47,125,79,0.25)] hover:bg-[#266742]"
                  : "cursor-not-allowed bg-[#E4EBE5] text-[#93A79A]")
              }
              onClick={submit}
            >
              {submitting ? "正在创建支付单…" : agreed ? (payWith === "rice" ? "稻米支付" : "法币支付（演示）") : "请先勾选协议"}
            </button>
            <div className="mt-2 flex items-center justify-center gap-1 text-center text-[11px] text-[#7a746a]">
              <span>🔒</span>
              <span>登录账号：{me?.handle ?? "…"} · 演示环境不扣真实资金</span>
            </div>
            <Link href="/cart" className="mt-2 block text-center text-xs text-[#767C85] hover:text-[#2F7D4F]">返回购物车</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
