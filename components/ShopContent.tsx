"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import ActivityList from "@/components/ActivityList";
import CategorySections from "@/components/CategorySections";
import CategorySidebar from "@/components/CategorySidebar";
import FarmBannerArt from "@/components/FarmBannerArt";
import ProductCard from "@/components/ProductCard";
import ShareFarmCard from "@/components/ShareFarmCard";
import ShopNoticeCarousel, { type ShopNotice } from "@/components/ShopNoticeCarousel";
import Toast from "@/components/Toast";
import type { ActivityData, Cat1Data, FarmData, ProductData } from "@/components/types";

type ShareData = { id: string; name: string; priceCents: number; periodLabel: string; includes: string[] };
type ReviewData = { id: string; user: string; rating: number; text: string; date: string; channel: string };

const MODE_LABEL: Record<string, string> = {
  express: "快递",
  "same-city": "同城配送",
  pickup: "自提点",
  "share-cycle": "份额配送",
};

export default function ShopContent({
  farm,
  categories,
  products,
  activities,
  shares,
  primaryShareId,
  reviews,
  notices,
  query = "",
  explainer,
}: {
  farm: FarmData;
  categories: Cat1Data[];
  products: ProductData[];
  activities: ActivityData[];
  shares: ShareData[];
  primaryShareId?: string | null;
  reviews?: ReviewData[];
  notices: ShopNotice[];
  query?: string;
  /** 由页面注入的「为什么这家农场排在这里」说明块，放在主列底部 */
  explainer?: ReactNode;
}) {
  const preferred =
    categories.find((c) => c.name === "蔬菜菌菇" && (c.supply ?? 0) > 0) ??
    categories.find((c) => (c.supply ?? 0) > 0) ??
    categories[0];
  const [activeId, setActiveId] = useState(preferred?.id ?? "");
  const [pickedCat3, setPickedCat3] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const active = categories.find((c) => c.id === activeId) ?? preferred;

  const q = query.trim();
  const searched = useMemo(() => {
    if (!q) return [];
    return products.filter((p) => p.title.includes(q) || p.cat3.includes(q));
  }, [products, q]);
  const picked = useMemo(() => (pickedCat3 ? products.filter((p) => p.cat3 === pickedCat3) : []), [products, pickedCat3]);

  useEffect(() => {
    if (!pickedCat3) return;
    const el = document.getElementById("shop-products");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [pickedCat3]);

  return (
    <div className="flex items-start gap-4">
      <CategorySidebar categories={categories} activeId={activeId} onSelect={(id) => { setActiveId(id); setPickedCat3(null); }} />

      <div className="min-w-0 flex-1">
        {/* 店铺 Banner（商户宣传主页，§6.4 ④⑤） */}
        <div
          className="relative h-[360px] overflow-hidden rounded-lg text-white shadow-card"
          style={{ background: "linear-gradient(120deg, hsl(" + farm.hue + " 34% 24%) 0%, hsl(" + farm.hue + " 30% 36%) 55%, hsl(" + ((farm.hue + 35) % 360) + " 34% 52%) 100%)" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle at 82% 18%, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 22px)" }}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[52%] opacity-30">
            <FarmBannerArt hue={farm.hue} className="h-full w-full" />
          </div>

          <div className="relative flex h-full flex-col p-7">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-full bg-white/20 px-2.5 py-1">店铺宣传主页</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1">{farm.cert}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1">信用 {farm.creditRating}</span>
              {farm.acceptsRice ? <span className="rounded-full bg-white/90 px-2.5 py-1 text-[#2F7D4F]">支持稻米</span> : null}
            </div>
            <p className="mt-2 max-w-[420px] text-[11px] leading-5 text-white/70">
              商户自己的宣传主页：活动与任务可同步到乡建DAO；分享店铺时主视图仍以生态联盟名义呈现。
            </p>

            <div className="mt-auto max-w-[680px]">
              <div className="text-[10px] tracking-[0.32em] text-white/70">商户 SLOGAN</div>
              <div className="mt-1.5 text-[34px] font-semibold leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]">{farm.slogan}</div>
              <p className="mt-2 line-clamp-2 max-w-[520px] text-sm leading-6 text-white/85">{farm.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {primaryShareId ? (
                  <Link href={"/shares/" + primaryShareId} className="eco-btn bg-white font-medium text-[#2F7D4F] shadow-sm hover:bg-[#EAF3EE]">
                    购买CSA份额
                  </Link>
                ) : farm.market === "rural" ? (
                  <span className="rounded-full bg-white/15 px-3 py-1.5 text-[11px] text-white/85" title="农家市场不提供 CSA 份额（规划 §4.2）">
                    农家市场不提供 CSA 份额
                  </span>
                ) : (
                  <span className="eco-btn cursor-not-allowed bg-white/30 text-white/80" title="本店暂未开放 CSA 份额">本店暂无份额</span>
                )}
                <ShareFarmCard farmName={farm.name} city={farm.city} slogan={farm.slogan} hue={farm.hue} cert={farm.cert} />
                <Link href="/csa" className="eco-btn border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                  去其他份额农园
                </Link>
                <Link href="/" className="eco-btn border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                  返回联盟主页
                </Link>
              </div>
              {farm.acceptsRice ? <p className="mt-2 text-[11px] text-white/75">可用稻米支付 · 稻米段免佣</p> : null}
            </div>
          </div>

          <div className="absolute right-6 top-6 text-right text-[11px] leading-5 text-white/85">
            <div>在售 {products.length} 件</div>
            <div>★ {farm.rating.toFixed(1)} 好评</div>
            <div>距您 {farm.distanceKm} km</div>
          </div>
        </div>

        {/* 店内商品 / 目录】 */}
        {q ? (
          <section id="shop-products" className="eco-card mt-4 p-4">
            <div className="mb-3 flex flex-wrap items-baseline gap-2">
              <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">店内搜索「{q}」</h2>
              <span className="text-xs text-[#767C85]">仅在本店 {products.length} 件商品中检索 · 命中 {searched.length} 件</span>
              <Link href={"/shop/" + farm.id} className="ml-auto text-xs text-[#2F7D4F] hover:underline">清空搜索 ›</Link>
            </div>
            {searched.length === 0 ? (
              <div className="rounded bg-[#FBF8F2] py-10 text-center text-sm text-[#767C85]">
                本店没有匹配「{q}」的商品。<Link href={"/shop/" + farm.id} className="text-[#2F7D4F] underline">查看全部商品</Link>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {searched.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </section>
        ) : null}

        {!q && pickedCat3 ? (
          <section id="shop-products" className="eco-card mt-4 p-4">
            <div className="mb-3 flex flex-wrap items-baseline gap-2">
              <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">本店 · {pickedCat3}</h2>
              <span className="text-xs text-[#767C85]">在售 {picked.length} 件 · 按店内固定排序（时令 → 产品力 → 销量）</span>
              <button type="button" onClick={() => setPickedCat3(null)} className="ml-auto rounded-full border border-[#e5dfd2] bg-white px-2.5 py-1 text-xs text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F]">
                返回全部目录
              </button>
            </div>
            {picked.length === 0 ? (
              <div className="rounded bg-[#FBF8F2] py-10 text-center text-sm text-[#767C85]">该目录在本店暂无在售商品。</div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {picked.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </section>
        ) : null}

        {!q && !pickedCat3 ? (
          <>
            <div className="mt-4 flex flex-wrap items-baseline gap-2 px-1">
              <h2 className="text-[18px] font-semibold text-[#23272E]">店铺目录</h2>
              <span className="text-xs text-[#767C85]">
                {active?.name ?? "—"} · 只展示本店在售商品 · 点击三级目录查看本店该品类
              </span>
            </div>
            {active ? (
              <CategorySections
                cat1={active}
                market={farm.market}
                onTip={setTip}
                onPick={(item) => setPickedCat3(item.name)}
              />
            ) : (
              <div className="eco-card mt-4 px-6 py-12 text-center text-sm text-[#5F6672]">本店暂无在售商品。</div>
            )}
          </>
        ) : null}

        {shares.length > 0 ? (
          <div className="eco-card mt-4 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold">本店 CSA 份额</h2>
              {farm.acceptsRice ? <span className="text-[11px] text-[#2F7D4F]">可用稻米支付</span> : null}
            </div>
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
                    <Link href={"/shares/" + s.id} className="rounded-lg border border-[#2F7D4F]/35 bg-white px-2.5 py-1 text-xs text-[#2F7D4F] transition hover:border-[#2F7D4F] hover:bg-[#2F7D4F] hover:text-white">
                      查看份额
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="eco-card mt-4 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold">配送与运费</h2>
            <Link href="/legal/trade" className="text-xs text-[#8C6A48] hover:underline">交易规则 ›</Link>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="rounded bg-[#FBF8F2] px-3 py-2">
              <div className="text-xs text-[#767C85]">配送方式</div>
              <div className="mt-0.5 text-[#23272E]">
                {farm.delivery.modes.map((m) => MODE_LABEL[m] ?? m).join(" / ")}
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

        <div className="eco-card mt-4 p-4">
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

        <div className="mt-4">
          <ActivityList activities={activities} heading="农场活动" farmName={farm.name} />
        </div>

        {explainer ? <div className="mt-4">{explainer}</div> : null}
      </div>

      <aside className="w-[240px] shrink-0 space-y-4 min-[1440px]:w-[267px]">
        <div className="eco-card p-3">
          <div className="mb-1 text-[11px] tracking-[0.2em] text-[#8C6A48]">商户 SLOGAN</div>
          <div className="text-[15px] font-semibold leading-6 text-[#23272E]">{farm.slogan}</div>
          <p className="mt-1.5 line-clamp-4 text-[11px] leading-5 text-[#5F6672]">{farm.description}</p>
          <div className="mt-2 flex flex-wrap gap-1 text-[10px]">
            <span className="rounded bg-[#EAF3EE] px-1.5 py-0.5 text-[#2F7D4F]">{farm.cert}</span>
            <span className="rounded bg-[#FBF8F2] px-1.5 py-0.5 text-[#5F6672]">信用 {farm.creditRating}</span>
            {farm.acceptsRice ? <span className="rounded bg-[#2F7D4F] px-1.5 py-0.5 text-white">稻米</span> : null}
          </div>
        </div>

        <div className="flex gap-2">
          <div
            aria-hidden="true"
            className="flex w-[42px] shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-[#2F7D4F] to-[#1d4a32] py-4 text-white/90"
            style={{ writingMode: "vertical-rl" }}
          >
            <span className="text-[10px] tracking-[0.55em]">S L O G A N</span>
          </div>
          <div className="eco-card min-w-0 flex-1 p-2">
            <ShopNoticeCarousel notices={notices} />
          </div>
        </div>

        <div className="eco-card p-3 text-xs">
          <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">店铺信息</h2>
          <dl className="space-y-1.5 text-[11px] leading-5">
            <div className="flex justify-between gap-2"><dt className="text-[#767C85]">所在地</dt><dd className="text-[#23272E]">{farm.province}{farm.city}{farm.district}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[#767C85]">距您</dt><dd className="text-[#23272E]">{farm.distanceKm} km</dd></div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#767C85]">好评</dt>
              <dd className="text-right text-[#23272E]">
                ★ {farm.rating.toFixed(1)}
                <span className="block text-[10px] text-[#767C85]">线上 {farm.reviewScoreOnline?.toFixed(1) ?? "—"} / 线下 {farm.reviewScoreOffline?.toFixed(1) ?? "—"}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-2"><dt className="text-[#767C85]">在售商品</dt><dd className="text-[#23272E]">{products.length} 件</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[#767C85]">份额</dt><dd className="text-[#23272E]">{shares.length} 个</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[#767C85]">配送</dt><dd className="max-w-[60%] text-right text-[#23272E]">{farm.delivery.modes.map((m) => MODE_LABEL[m] ?? m).join(" / ")}</dd></div>
          </dl>
          {farm.delivery.pickupAddress ? (
            <p className="mt-2 border-t border-[#f2ede3] pt-2 text-[11px] leading-5 text-[#5F6672]">自提点：{farm.delivery.pickupAddress}</p>
          ) : null}
          <Link href="/csa" className="mt-2 inline-block text-[11px] font-medium text-[#2F7D4F] hover:underline">去其他份额农园 ›</Link>
        </div>

        <div className="eco-card p-3 text-[11px] leading-5 text-[#5F6672]">
          <div className="mb-1.5 text-sm font-semibold text-[#23272E]">联盟统一保障</div>
          <ul className="space-y-1">
            <li>· 客服、售后与反馈由联盟统一受理</li>
            <li>· 生鲜质量问题 48h 内审核可退</li>
            <li>· 分享主图以联盟名义呈现，不使用商户 slogan</li>
          </ul>
          <Link href="/support" className="mt-2 inline-block font-medium text-[#2F7D4F] hover:underline">联盟客服 ›</Link>
        </div>
      </aside>

      <Toast message={tip} onDone={() => setTip(null)} />
    </div>
  );
}
