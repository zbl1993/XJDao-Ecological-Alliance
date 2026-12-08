import Link from "next/link";
import { ensureFresh } from "@/lib/db";
import DeliveryCalendar from "@/components/DeliveryCalendar";
import FarmBannerArt from "@/components/FarmBannerArt";
import SharePurchasePanel from "@/components/SharePurchasePanel";
import { getFarm, getShare, shareDeliveryPeriods, toFarmData } from "@/lib/catalog";
import { resolveMarket } from "@/lib/market";
import type { Metadata } from "next";
import StatusPanel from "@/components/StatusPanel";

export const metadata: Metadata = {
  title: "份额详情",
  description: "CSA 份额的配送日历、价格与退改规则。",
};

export const dynamic = "force-dynamic";

const MODE_LABEL: Record<string, string> = {
  express: "快递",
  "same-city": "同城配送",
  pickup: "自提点",
  "share-cycle": "份额周期配送",
};

export default async function ShareDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ shareId: string }>;
  searchParams: Promise<{ market?: string }>;
}) {
  await ensureFresh();
  const market = await resolveMarket(await searchParams);
  const { shareId } = await params;
  const share = getShare(shareId);
  const farm = share ? getFarm(share.farmId) : undefined;
  if (!share || !farm) {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-16">
        <StatusPanel
          icon="🌾"
          title="份额不存在"
          desc="该份额可能已下架或链接有误，去份额农园列表看看其他选择。"
          primary={{ href: "/csa", label: "返回 CSA 份额农园" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  const farmData = toFarmData(farm);
  const periods = shareDeliveryPeriods(share.id);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#767C85]">
        <Link href="/" className="hover:text-[#2F7D4F]">首页</Link>
        <span>/</span>
        <Link href="/csa" className="hover:text-[#2F7D4F]">CSA 份额农园</Link>
        <span>/</span>
        <span className="text-[#23272E]">{share.name}</span>
      </div>

      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 space-y-4">
          <div className="eco-card overflow-hidden">
            <div
              className="relative overflow-hidden px-6 py-5 text-white"
              style={{ background: "linear-gradient(120deg, hsl(" + farmData.hue + " 34% 28%) 0%, hsl(" + farmData.hue + " 30% 42%) 58%, hsl(" + ((farmData.hue + 35) % 360) + " 34% 56%) 100%)" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{ backgroundImage: "radial-gradient(circle at 86% 12%, rgba(255,255,255,0.6) 0, rgba(255,255,255,0) 45%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 22px)" }}
              />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-[42%] opacity-30">
                <FarmBannerArt hue={farmData.hue} className="h-full w-full" />
              </div>
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5">CSA 份额</span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5">{farmData.cert}</span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5">信用 {farmData.creditRating}</span>
                </div>
                <h1 className="mt-2 text-[30px] font-semibold leading-tight">{share.name}</h1>
                <div className="mt-1.5 text-sm text-white/85">
                  农场：
                  <Link href={"/shop/" + farmData.id} className="underline decoration-white/40 underline-offset-4 hover:text-white">
                    {farmData.name}
                  </Link>
                  <span className="mx-1.5 text-white/40">|</span>
                  {farmData.province}{farmData.city} · 距您 {farmData.distanceKm} km · 好评 {farmData.rating.toFixed(1)}
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-lg bg-[#FBF8F2] px-3 py-2">
                  <div className="text-xs text-[#767C85]">配送周期</div>
                  <div className="mt-0.5 text-[#23272E]">{share.periodLabel}</div>
                </div>
                <div className="rounded-lg bg-[#FBF8F2] px-3 py-2">
                  <div className="text-xs text-[#767C85]">配送范围</div>
                  <div className="mt-0.5 text-[#23272E]">{share.deliveryRange ?? "以农场确认为准"}</div>
                </div>
                <div className="rounded-lg bg-[#FBF8F2] px-3 py-2">
                  <div className="text-xs text-[#767C85]">配送方式</div>
                  <div className="mt-0.5 text-[#23272E]">
                    {farmData.delivery.modes.map((m) => MODE_LABEL[m] ?? m).join(" / ")}
                    {farmData.delivery.coldChain ? " · 冷链" : ""}
                  </div>
                </div>
              </div>
              <h2 className="mt-5 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">份额包含</h2>
              <ul className="mt-2 grid grid-cols-2 gap-1.5 text-sm text-[#5F6672]">
                {share.includes.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <span className="mt-0.5 text-[#2F7D4F]">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="eco-card p-4">
            <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">配送日历</h2>
            <DeliveryCalendar periods={periods} />
          </div>

          <div className="eco-card p-4">
            <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">退改规则</h2>
            <p className="text-sm leading-7 text-[#5F6672]">{share.refundRule}</p>
            <ul className="mt-2 list-disc pl-5 text-sm leading-7 text-[#5F6672]">
              <li>份额为预付式商品，购买前须勾选电子协议，协议版本写入订单；</li>
              <li>农场退出或停配时，平台优先协调其他农场承接剩余份额，无法承接时按未配送期数退款；</li>
              <li>生鲜类商品不适用七天无理由退货，质量问题按《交易规则》处理。</li>
            </ul>
          </div>

          <div className="eco-card p-4">
            <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">农场承诺</h2>
            <p className="text-sm leading-7 text-[#5F6672]">{farmData.description}</p>
            <div className="mt-2 text-xs text-[#767C85]">
              认证：{farmData.cert} · 联盟信用 {farmData.creditRating} 级 · 社会贡献度 {farmData.socialContribution.toFixed(2)}
            </div>
          </div>
        </div>

        <aside className="w-[300px] shrink-0 space-y-4">
          {market === "rural" ? (
            <div className="eco-card p-4 text-center">
              <div className="text-sm font-semibold text-[#8C6A48]">农家市场不提供 CSA 份额</div>
              <p className="mt-1 text-xs leading-5 text-[#5F6672]">
                该份额属于生态农场（农场持有效联盟参与式认证）。切换到生态市场后可勾选协议并购买。
              </p>
              <Link href={"/shares/" + share.id + "?market=eco"} className="eco-btn eco-btn-primary mt-3 w-full">
                切换到生态市场
              </Link>
            </div>
          ) : (
            <SharePurchasePanel
              shareId={share.id}
              shareName={share.name}
              priceCents={share.priceCents}
              periodLabel={share.periodLabel}
            />
          )}
          <div className="eco-card p-4 text-xs leading-6 text-[#5F6672]">
            <div className="mb-1 text-sm font-semibold text-[#23272E]">为什么推荐这家农场</div>
            <div>联盟默认分 = 0.35×社会贡献度 + 0.25×信用评级 + 0.25×产品力 + 0.15×好评率。</div>
            <Link href="/legal/rules#metrics" className="mt-1 inline-block text-[#2F7D4F] hover:underline">查看五因子指标说明 ›</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
