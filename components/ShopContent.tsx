"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ActivityList from "@/components/ActivityList";
import ProductCard from "@/components/ProductCard";
import FarmBannerArt from "@/components/FarmBannerArt";
import ShareFarmCard from "@/components/ShareFarmCard";
import Toast from "@/components/Toast";
import type { ActivityData, FarmData, ProductData } from "@/components/types";

type ShareData = { id: string; name: string; priceCents: number; periodLabel: string; includes: string[] };
type ReviewData = { id: string; user: string; rating: number; text: string; date: string; channel: string };

export default function ShopContent({
  farm,
  products,
  activities,
  shares,
  primaryShareId,
  reviews,
}: {
  farm: FarmData;
  products: ProductData[];
  activities: ActivityData[];
  shares: ShareData[];
  primaryShareId?: string | null;
  reviews?: ReviewData[];
}) {
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return products;
    return products.filter((p) => p.title.includes(q) || p.cat3.includes(q));
  }, [products, query]);

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-hidden rounded-2xl p-7 text-white shadow-[0_14px_36px_rgba(35,60,40,0.18)]"
        style={{ background: "linear-gradient(120deg, hsl(" + farm.hue + " 34% 26%) 0%, hsl(" + farm.hue + " 30% 40%) 55%, hsl(" + ((farm.hue + 35) % 360) + " 34% 56%) 100%)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 82% 18%, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 22px)" }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[48%] opacity-30">
          <FarmBannerArt hue={farm.hue} className="h-full w-full" />
        </div>
        <div className="relative flex flex-wrap items-start gap-4">
          <span
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-2xl font-semibold backdrop-blur"
            style={{ textShadow: "0 2px 6px rgba(0,0,0,0.25)" }}
          >
            {farm.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[34px] font-semibold leading-none tracking-wide">{farm.name}</h1>
              <span className={"rounded-full px-2.5 py-0.5 text-xs " + (farm.market === "eco" ? "bg-white/25" : "bg-[#E08A2E]")}>
                {farm.market === "eco" ? "生态市场" : "农家市场 · 未经认证"}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs">{farm.cert}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs">信用 {farm.creditRating}</span>
            </div>
            <p className="mt-2 text-[15px] text-white/90">{farm.slogan}</p>
            <p className="mt-1 text-xs text-white/70">
              {farm.province}{farm.city}{farm.district} · 距您 {farm.distanceKm} km · 好评 {farm.rating.toFixed(1)} · 已售 {farm.csa ? "CSA 份额" : "当季商品"}
            </p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <Link href={primaryShareId ? "/shares/" + primaryShareId : "/csa"} className="eco-btn bg-white text-[#2F7D4F] shadow-sm hover:bg-[#EAF3EE]">购买CSA份额</Link>
          <ShareFarmCard farmName={farm.name} city={farm.city} slogan={farm.slogan} hue={farm.hue} cert={farm.cert} />
          <Link href="/csa" className="eco-btn border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20">
            去其他份额农园
          </Link>
          <Link href="/" className="eco-btn border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20">
            返回联盟主页
          </Link>
        </div>
      </div>

      <div className="eco-card p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 className="text-[20px] font-semibold">店内商品</h2>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="店内搜索：如 西红柿 / 菠菜"
            className="eco-input ml-auto w-[280px]"
          />
          <span className="text-xs text-[#767C85]">{filtered.length} / {products.length} 件</span>
        </div>
        {filtered.length === 0 ? (
          <div className="rounded bg-[#FBF8F2] py-10 text-center text-sm text-[#767C85]">没有匹配的商品</div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      {shares.length > 0 ? (
        <div className="eco-card p-4">
          <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold">本店 CSA 份额</h2>
          <div className="grid grid-cols-3 gap-3">
            {shares.map((s) => (
              <div key={s.id} className="group rounded-xl border border-[#f0ece2] bg-[#FBFDF9] p-3.5 transition hover:border-[#2F7D4F]/40 hover:shadow-[0_8px_20px_rgba(47,125,79,0.10)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold text-[#23272E]">{s.name}</div>
                  <span className="shrink-0 rounded-full bg-[#EAF3EE] px-2 py-0.5 text-[10px] text-[#2F7D4F]">{s.periodLabel}</span>
                </div>
                <div className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#767C85]">{s.includes.join(" · ")}</div>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[18px] font-semibold text-[#2F7D4F]"><span className="text-xs">¥</span>{(s.priceCents / 100).toFixed(0)}</span>
                  <Link href={"/shares/" + s.id} className="rounded-lg border border-[#2F7D4F]/35 bg-white px-2.5 py-1 text-xs text-[#2F7D4F] transition hover:border-[#2F7D4F] hover:bg-[#2F7D4F] hover:text-white">查看份额</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="eco-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold">配送与运费</h2>
          <Link href="/legal/trade" className="text-xs text-[#8C6A48] hover:underline">交易规则 ›</Link>
        </div>
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="rounded bg-[#FBF8F2] px-3 py-2">
            <div className="text-xs text-[#767C85]">配送方式</div>
            <div className="mt-0.5 text-[#23272E]">
              {farm.delivery.modes
                .map((m) => ({ express: "快递", "same-city": "同城配送", pickup: "自提点", "share-cycle": "份额配送" } as Record<string, string>)[m] ?? m)
                .join(" / ")}
              {farm.delivery.coldChain ? " · 冷链" : " · 常温"}
            </div>
          </div>
          <div className="rounded bg-[#FBF8F2] px-3 py-2">
            <div className="text-xs text-[#767C85]">预计时效</div>
            <div className="mt-0.5 text-[#23272E]">{farm.delivery.leadTimeDays} 天内发货 · 可配送 {farm.delivery.rangeCodes.length} 个行政区</div>
          </div>
          <div className="rounded bg-[#FBF8F2] px-3 py-2">
            <div className="text-xs text-[#767C85]">运费模板</div>
            <div className="mt-0.5 text-[#23272E]">
              {farm.shippingRules.map((r) => (r.region === "*" ? "其他地区" : r.region) + " 首件 ¥" + (r.firstCents / 100) + (r.freeOverCents ? "，满 ¥" + (r.freeOverCents / 100) + " 包邮" : "")).join("；")}
            </div>
          </div>
        </div>
        <div className="mt-2 text-xs text-[#767C85]">退换货：生鲜不支持七天无理由，质量问题 48h 内审核可退；运费不计佣金基数。</div>
      </div>

      <div className="eco-card p-4">
        <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold">门店告示</h2>
        <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-1">
          {farm.notices.map((n, i) => (
            <div
              key={n}
              className={
                "flex min-w-[240px] items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-5 " +
                (i % 3 === 0 ? "border-[#e3ecdd] bg-[#F6FAF3] text-[#4b6a4f]" : i % 3 === 1 ? "border-[#f0e6d6] bg-[#FDF9F2] text-[#7a5f3f]" : "border-[#ece6da] bg-[#FBF8F2] text-[#5F6672]")
              }
            >
              <span className="mt-0.5 text-sm">📢</span>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="eco-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold">用户评价（只读）</h2>
          <span className="text-xs text-[#767C85]">仅已购用户可评 · 演示数据</span>
        </div>
        {(reviews ?? []).length === 0 ? (
          <div className="rounded bg-[#FBF8F2] py-6 text-center text-sm text-[#767C85]">暂无评价</div>
        ) : (
          <div className="space-y-2.5">
            {(reviews ?? []).map((r, i) => (
              <div key={r.id} className="flex gap-3 rounded-xl border border-[#f0ece2] bg-white px-3.5 py-3 transition hover:border-[#d8d2c6]">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, hsl(" + ((i * 67 + 140) % 360) + " 36% 42%), hsl(" + ((i * 67 + 175) % 360) + " 34% 32%))" }}
                >
                  {r.user.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-[#23272E]">{r.user}</span>
                    <span className="text-[#E08A2E]">{"★".repeat(Math.round(r.rating))}{"☆".repeat(5 - Math.round(r.rating))}</span>
                    <span className={r.channel === "offline" ? "rounded-full bg-[#f7efe3] px-1.5 py-0.5 text-[#8C6A48]" : "rounded-full bg-[#EAF3EE] px-1.5 py-0.5 text-[#2F7D4F]"}>
                      {r.channel === "offline" ? "线下抽检" : "线上评价"}
                    </span>
                    <span className="ml-auto text-[#7a746a]">{r.date}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-[#5F6672]">{r.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ActivityList activities={activities} heading="农场活动" farmName={farm.name} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
