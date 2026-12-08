import Link from "next/link";
import { ensureFresh } from "@/lib/db";
import CsaFarmCard from "@/components/CsaFarmCard";
import FarmBannerArt from "@/components/FarmBannerArt";
import SortBar from "@/components/SortBar";
import { farmsWithShares, sharesOfFarm, sortFarms, toFarmData, type SortKey } from "@/lib/catalog";
import { csaStateOf, partitionLimited } from "@/lib/csa";
import { marketLabel, resolveMarket } from "@/lib/market";
import { CSA_LIMITED_MESSAGE } from "@/seed/csa";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSA 份额农园",
  description: "按社会贡献度、联盟信用、产品力与好评率排序的 CSA 份额农园列表。",
};

export const dynamic = "force-dynamic";

export default async function CsaPage({
  searchParams,
}: {
  searchParams: Promise<{ market?: string; sort?: string; order?: string }>;
}) {
  await ensureFresh();
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const sortKey = (["default", "power", "distance", "price"].includes(sp.sort ?? "") ? sp.sort : "default") as SortKey;
  const order = sp.order === "desc" ? "desc" : "asc";

  const ranked = sortFarms(farmsWithShares(market), sortKey, order).map((farm) => ({
    farm,
    shares: sharesOfFarm(farm.id),
    state: csaStateOf(farm.id),
  }));
  // 受限份额农场自动后移（规划 §6.2 ②）
  const rows = partitionLimited(ranked, (row) => row.state.limited);
  // 右栏「CSA 明星农场」始终按四维默认排序，不跟随用户切换（规划 §6.2 / §7.2）
  const stars = sortFarms(farmsWithShares(market), "default")
    .slice(0, 5)
    .map((farm) => ({ farm: toFarmData(farm), state: csaStateOf(farm.id) }));

  const allShares = rows.flatMap((row) => row.shares);
  const minPrice = allShares.length > 0 ? Math.min(...allShares.map((s) => s.priceCents)) : 0;
  const limitedCount = rows.filter((row) => row.state.limited).length;

  const hrefFor = (extra: Record<string, string>) => {
    const params = new URLSearchParams();
    if (market === "rural") params.set("market", "rural");
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    const qs = params.toString();
    return "/csa" + (qs ? "?" + qs : "");
  };
  const sortLinks = [
    { label: "默认排序", href: hrefFor({}), active: sortKey === "default" },
    { label: "产品力 ↓", href: hrefFor({ sort: "power" }), active: sortKey === "power" },
    { label: "距离 ↑", href: hrefFor({ sort: "distance" }), active: sortKey === "distance" },
    {
      label: "价格" + (sortKey === "price" ? (order === "asc" ? " ↑" : " ↓") : " ↕"),
      href: hrefFor({ sort: "price", order: sortKey === "price" && order === "asc" ? "desc" : "asc" }),
      active: sortKey === "price",
      title: "按该农园当前在售份额的最低价格排序，并列时比默认分",
    },
  ];
  const sortNote =
    sortKey === "default"
      ? "默认：四维农场分 0.35 / 0.25 / 0.25 / 0.15"
      : sortKey === "price"
        ? "按最低在售份额价，默认分仅作并列 tie-breaker"
        : "已切换排序，默认分仅作并列 tie-breaker";

  return (
    <div className="mx-auto max-w-[1600px] px-6 py-4 pr-[92px]">
      <nav aria-label="面包屑" className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#767C85]">
        <Link href="/" className="hover:text-[#2F7D4F]">首页</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#23272E]">CSA 份额农园</span>
        <Link href="/" className="ml-auto rounded-full border border-[#e5dfd2] bg-white px-2.5 py-1 text-[#5F6672] transition hover:border-[#2F7D4F]/40 hover:text-[#2F7D4F]">
          ← 返回联盟主页
        </Link>
      </nav>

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
          <div className="text-xs tracking-widest text-white/70">CSA 份额农园 · {marketLabel(market)}</div>
          <h1 className="mt-1 text-[30px] font-semibold">按周吃当季菜，先付费后种菜</h1>
          <p className="mt-1.5 max-w-[640px] text-sm leading-6 text-white/85">
            份额农园只对联盟生态农场开放：按周配送当季蔬菜，价格与配送周期由农场公示，未配送期数可按比例退款。
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full bg-white/20 px-2.5 py-1">份额农园 {rows.length} 家</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">可购份额 {allShares.length} 个</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1">最低 ¥{(minPrice / 100).toFixed(0)} / 期</span>
            {limitedCount > 0 ? (
              <span className="rounded-full bg-white/15 px-2.5 py-1" title={CSA_LIMITED_MESSAGE}>
                {limitedCount} 家已达约定销售量（已后移）
              </span>
            ) : null}
            <span className="rounded-full bg-white/10 px-2.5 py-1">演示环境 · 不涉及真实资金</span>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <SortBar links={sortLinks} note={sortNote} explainHref="/legal/rules#metrics" />

          {market === "rural" ? (
            <div className="eco-card mb-4 px-6 py-10 text-center">
              <p className="text-sm text-[#5F6672]">CSA 份额只对持有效认证的生态农场开放，农家市场暂不提供份额。</p>
              <Link href="/csa?market=eco" className="eco-btn eco-btn-primary mt-4">切换到生态市场查看份额农园</Link>
            </div>
          ) : null}

          {rows.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {rows.map(({ farm, shares, state }) => (
                <CsaFarmCard key={farm.id} farm={toFarmData(farm)} shares={shares} state={state} />
              ))}
            </div>
          ) : (
            <div className="eco-card px-6 py-14 text-center">
              <p className="text-sm text-[#5F6672]">当前市场还没有份额农园。切换市场或稍后再来看看。</p>
              <Link href="/csa?market=eco" className="eco-btn eco-btn-primary mt-4">查看生态市场</Link>
            </div>
          )}

          <div className="mt-4 grid grid-cols-3 gap-4">
            {[
              { title: "怎么配送", desc: "按份额周期每周配送，配送范围与日期以份额详情页的配送日历为准；同城支持自提。" },
              { title: "怎么退款", desc: "未配送期数可按比例退款；已发生成本（种苗、人工）在份额协议中写明，审核通过后原路退回。" },
              { title: "为什么限额", desc: "同类份额按农场投入规模设销售上限，达上限的农园自动后移，避免个别农场无序扩张。" },
            ].map((card) => (
              <div key={card.title} className="eco-card p-4">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#2F7D4F]" />
                  <h2 className="text-sm font-semibold text-[#23272E]">{card.title}</h2>
                </div>
                <p className="text-xs leading-6 text-[#5F6672]">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="w-[240px] shrink-0 space-y-4 min-[1440px]:w-[267px]">
          <div className="eco-card p-3">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">CSA 明星农场</h2>
              <span className="text-[10px] text-[#8a8378]">四维默认分</span>
            </div>
            <ol className="space-y-1">
              {stars.map(({ farm, state }, index) => (
                <li key={farm.id}>
                  <Link
                    href={"/shop/" + farm.id}
                    className="group flex items-center gap-2 rounded-lg px-1.5 py-2 transition hover:bg-[#FBF8F2]"
                    title={"四维默认分排序 · 信用 " + farm.creditRating + (state.limited ? " · " + CSA_LIMITED_MESSAGE : "")}
                  >
                    <span className="w-4 shrink-0 text-[11px] font-semibold text-[#8C6A48]">{String(index + 1).padStart(2, "0")}</span>
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, hsl(" + farm.hue + " 38% 42%), hsl(" + ((farm.hue + 30) % 360) + " 40% 30%))" }}
                      aria-hidden="true"
                    >
                      {farm.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1">
                        <span className="truncate text-[12.5px] font-semibold text-[#23272E] group-hover:text-[#2F7D4F]">{farm.name}</span>
                        {farm.acceptsRice ? <span className="shrink-0 rounded bg-[#2F7D4F] px-1 text-[9px] leading-4 text-white">稻米</span> : null}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[#767C85]">
                        <span>📍 {farm.city}·{farm.district}</span>
                        <span className="text-[#E08A2E]">★ {farm.rating.toFixed(1)}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-[#b7b0a4] transition group-hover:translate-x-0.5 group-hover:text-[#2F7D4F]">›</span>
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mt-2 border-t border-[#f2ede3] pt-2 text-[11px] leading-5 text-[#767C85]">
              右栏按「社会贡献度 · 信用评级 · 产品力 · 好评率」固定排序，不随上方切换。
            </p>
            <Link href="/legal/rules#metrics" className="mt-1 inline-block text-[11px] text-[#2F7D4F] hover:underline">
              指标口径与权重 ›
            </Link>
          </div>

          <div className="eco-card p-3 text-[11px] leading-5 text-[#5F6672]">
            <div className="mb-1.5 text-sm font-semibold text-[#23272E]">份额购买须知</div>
            <ul className="space-y-1">
              <li>· 只对持有效认证的生态农场开放</li>
              <li>· 先付费、后种菜，按周配送当季菜</li>
              <li>· 未配送期数可按比例退款</li>
              <li>· 支持稻米的农场可全额用稻米支付</li>
            </ul>
            <Link href="/csa?market=eco" className="mt-2 inline-block font-medium text-[#2F7D4F] hover:underline">
              查看生态市场的全部份额 ›
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
