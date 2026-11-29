import Link from "next/link";
import FarmCard from "@/components/FarmCard";
import SortBar from "@/components/SortBar";
import { farmsWithShares, sharesOfFarm, sortFarms, toFarmData, type SortKey } from "@/lib/catalog";
import { resolveMarket } from "@/lib/market";
import type { FarmData } from "@/components/types";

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
      <div className="mb-4">
        <h1 className="text-[32px] font-semibold text-[#23272E]">CSA 份额农园</h1>
        <p className="mt-1 text-sm text-[#5F6672]">
          份额农园只对联盟生态农场开放：按周配送当季蔬菜，先付费、后种菜，价格与配送周期由农场公示。
        </p>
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
                  className="px-4 py-3 text-white"
                  style={{ background: "linear-gradient(120deg, hsl(" + farm.hue + " 34% 32%), hsl(" + ((farm.hue + 30) % 360) + " 30% 48%))" }}
                >
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">{farm.name}</h2>
                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[11px]">{farm.cert}</span>
                  </div>
                  <div className="mt-1 text-xs text-white/85">{farm.slogan} · {farm.city}·{farm.district} · {farm.distanceKm} km</div>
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
            <h2 className="mb-2 text-sm font-semibold text-[#23272E]">CSA 明星农场</h2>
            <div className="space-y-2">
              {stars.map((farm) => (
                <FarmCard key={farm.id} farm={farm} compact />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
