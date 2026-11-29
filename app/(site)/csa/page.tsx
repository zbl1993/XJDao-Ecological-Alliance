import Link from "next/link";
import FarmCard from "@/components/FarmCard";
import SortBar from "@/components/SortBar";
import { FARMS, sharesOfFarm } from "@/lib/catalog";
import type { FarmData } from "@/components/types";

export const dynamic = "force-dynamic";

export default function CsaPage() {
  const csaFarms = FARMS.filter((f) => f.csa);
  const rows = csaFarms.map((farm) => ({ farm, shares: sharesOfFarm(farm.id) }));
  const stars = [...FARMS].sort((a, b) => b.rating - a.rating).slice(0, 4);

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
          <SortBar note="演示版只开放默认排序（距离 / 价格 / 产品力见 ROADMAP）" />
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
                          <Link href={"/shop/" + farm.id} className="text-[11px] text-[#8C6A48] hover:underline">进入店铺 ›</Link>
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
                <FarmCard key={farm.id} farm={farm as FarmData} compact />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
