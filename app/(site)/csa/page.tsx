import Link from "next/link";
import FarmBannerArt from "@/components/FarmBannerArt";
import FarmCard from "@/components/FarmCard";
import SortBar from "@/components/SortBar";
import { farmsWithShares, sharesOfFarm, sortFarms, toFarmData, type SortKey } from "@/lib/catalog";
import { resolveMarket } from "@/lib/market";
import type { FarmData } from "@/components/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSA 份额农园",
  description: "按周配送当季蔬菜的份额农园列表。",
};

export const dynamic = "force-dynamic";

export default async function CsaPage({
  searchParams,
}: {
  searchParams: Promise<{ market?: string; sort?: string; order?: string }>;
}) {
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const sortKey = (["default", "power", "distance", "price"].includes(sp.sort ?? "") ? sp.sort : "default") as SortKey;
  const order = sp.order === "desc" ? "desc" : "asc";
  const csaFarms = sortFarms(farmsWithShares(market), sortKey, order);
  const rows = csaFarms.map((farm) => ({ farm, shares: sharesOfFarm(farm.id) }));
  // 右栏「CSA 明星农场」始终按四维默认排序，不跟随用户切换（规划 §6.2/§7.2）
  const stars = sortFarms(farmsWithShares(market), "default").slice(0, 4).map(toFarmData);
  const hrefFor = (extra: Record<string, string>) => {
    const params = new URLSearchParams();
    if (market === "rural") params.set("market", "rural");
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    const qs = params.toString();
    return "/csa" + (qs ? "?" + qs : "");
  };
  const allShares = rows.flatMap((row) => row.shares);
  const minPrice = allShares.length > 0 ? Math.min(...allShares.map((s) => s.priceCents)) : 0;
  const sortLinks = [
    { label: "默认排序", href: hrefFor({}), active: sortKey === "default" },
    { label: "产品力 ↓", href: hrefFor({ sort: "power" }), active: sortKey === "power" },
    { label: "距离 ↑", href: hrefFor({ sort: "distance" }), active: sortKey === "distance" },
    {
      label: "价格（最低份额）" + (sortKey === "price" ? (order === "asc" ? " ↑" : " ↓") : ""),
      href: hrefFor({ sort: "price", order: sortKey === "price" && order === "asc" ? "desc" : "asc" }),
      active: sortKey === "price",
    },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-6">
      <div className="relative mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2F7D4F] to-[#6f9a5f] px-7 py-6 text-white shadow-[0_14px_36px_rgba(35,60,40,0.16)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 88% 15%, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 22px)" }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[42%] opacity-30">
          <FarmBannerArt hue={128} className="h-full w-full" />
        </div>
        <div className="relative">
          <div className="text-xs tracking-widest text-white/70">CSA 份额农园</div>
          <h1 className="mt-1 text-[30px] font-semibold">按周吃当季菜，先付费后种菜</h1>
          <p className="mt-1.5 max-w-[640px] text-sm leading-6 text-white/85">
            份额农园只对联盟生态农场开放：按周配送当季蔬菜，价格与配送周期由农场公示，未配送期数可按比例退款。
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full bg-white/20 px-2.5 py-1">份额农园 {rows.length} 家</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">可购份额 {allShares.length} 个</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">最低 ¥{(minPrice / 100).toFixed(0)} / 期</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1">演示环境 · 不涉及真实资金</span>
          </div>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <SortBar links={sortLinks} note={sortKey === "default" ? "默认：四维农场分 0.35/0.25/0.25/0.15" : "已切换排序，默认分仅作并列 tie-breaker"} explainHref="/legal/rules#metrics" />
          {market === "rural" ? (
            <div className="eco-card mb-4 px-6 py-10 text-center">
              <p className="text-sm text-[#5F6672]">CSA 份额只对持有效认证的生态农场开放，农家市场暂不提供份额。</p>
              <Link href="/csa?market=eco" className="eco-btn eco-btn-primary mt-4">切换到生态市场查看份额农园</Link>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-4">
            {rows.map(({ farm, shares }) => (
              <div key={farm.id} className="eco-card overflow-hidden">
                <div
                  className="relative overflow-hidden px-5 py-4 text-white"
                  style={{ background: "linear-gradient(120deg, hsl(" + farm.hue + " 34% 28%), hsl(" + ((farm.hue + 30) % 360) + " 30% 45%))" }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{ backgroundImage: "radial-gradient(circle at 88% 20%, rgba(255,255,255,0.6) 0, rgba(255,255,255,0) 45%), repeating-linear-gradient(135deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 20px)" }}
                  />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-[46%] opacity-30">
                    <FarmBannerArt hue={farm.hue} className="h-full w-full" />
                  </div>
                  <div className="relative flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-base font-semibold">
                      {farm.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold leading-none">{farm.name}</h2>
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">{farm.cert}</span>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]">信用 {farm.creditRating}</span>
                      </div>
                      <div className="mt-1 text-xs text-white/85">{farm.slogan} · {farm.city}·{farm.district} · {farm.distanceKm} km · 好评 {farm.rating.toFixed(1)}</div>
                    </div>
                    <span className="hidden text-lg text-white/70 sm:block">›</span>
                  </div>
                </div>
                <div className="p-4">
                  <p className="mb-3 text-xs leading-5 text-[#5F6672]">{farm.description}</p>
                  <div className="space-y-2">
                    {shares.map((share) => (
                      <div key={share.id} className="flex items-center justify-between rounded border border-[#f0ece2] px-3 py-2">
                        <div>
                          <div className="text-sm font-medium text-[#23272E]">{share.name}</div>
                          <div className="text-xs text-[#767C85]">{share.periodLabel}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-semibold text-[#2F7D4F]">¥{(share.priceCents / 100).toFixed(0)}</div>
                          <div className="flex items-center justify-end gap-2">
                            <Link href={"/shares/" + share.id} className="text-[11px] text-[#2F7D4F] hover:underline">份额详情 ›</Link>
                            <Link href={"/shop/" + farm.id} className="text-[11px] text-[#8C6A48] hover:underline">进入店铺 ›</Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link href={"/shop/" + farm.id} className="eco-btn eco-btn-primary flex-1 !py-1.5 text-xs">进入农场店铺</Link>
                    <Link href="/" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回联盟主页</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <aside className="w-[240px] shrink-0">
          <div className="eco-card p-3">
            <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">CSA 明星农场</h2>
            <div className="space-y-2">
              {stars.map((farm) => (
                <FarmCard key={farm.id} farm={farm} compact />
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          { title: "怎么配送", desc: "按份额周期每周配送，配送范围与日期以份额详情页的配送日历为准；同城支持自提。" },
          { title: "怎么退款", desc: "未配送期数可按比例退款；已发生成本（种苗、人工）在份额协议中写明，审核通过后原路退回。" },
          { title: "怎么认证", desc: "只需持有效联盟参与式认证或国家认可认证的生态农场才能提供份额；认证规则全站公示。" },
        ].map((card) => (
          <div key={card.title} className="eco-card p-4">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#2F7D4F]" />
              <h3 className="text-sm font-semibold text-[#23272E]">{card.title}</h3>
            </div>
            <p className="text-xs leading-6 text-[#5F6672]">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
