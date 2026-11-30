import Link from "next/link";
import { CSA_LIMITED_MESSAGE } from "@/seed/csa";
import type { CsaShareState } from "@/lib/csa";
import type { FarmData } from "@/components/types";

export type CsaShareBrief = { id: string; name: string; priceCents: number; periodLabel: string };

/** P2 CSA 份额农园卡片（规划 §6.2 ③ 字段顺序：主图标 / 名称 / 地点 / 份额类型 / 好评率 + 信用 / 受限 / 稻米） */
export default function CsaFarmCard({
  farm,
  shares,
  state,
}: {
  farm: FarmData;
  shares: CsaShareBrief[];
  state: CsaShareState;
}) {
  const limited = state.limited;
  const minPrice = shares.length > 0 ? Math.min(...shares.map((s) => s.priceCents)) : 0;
  const primaryShare = shares[0];
  const online = farm.reviewScoreOnline ?? farm.rating;
  const offline = farm.reviewScoreOffline ?? farm.rating;

  return (
    <article
      className={
        "eco-card group relative flex flex-col overflow-hidden transition duration-200 " +
        (limited
          ? "border border-[#e6ddcc] bg-[#FCFAF6]"
          : "hover:-translate-y-0.5 hover:border-[#2F7D4F]/25 hover:shadow-[0_12px_28px_rgba(47,125,79,0.12)]")
      }
      title={limited ? CSA_LIMITED_MESSAGE : undefined}
    >
      {/* 整卡点击进入 P4（J4）；下方文字与份额链接浮在其上 */}
      <Link href={"/shop/" + farm.id} className="absolute inset-0 z-0" aria-label={"进入 " + farm.name + " 的农场店铺"} />

      <div className="flex items-center justify-between gap-2 px-4 pt-3 text-[10px] leading-4">
        {farm.acceptsRice ? (
          <span className="rounded bg-[#2F7D4F] px-1.5 py-0.5 text-white" title="该农场已开通稻米收款，可用稻米支付">
            稻米
          </span>
        ) : (
          <span aria-hidden="true" />
        )}
        {limited ? (
          <span className="rounded bg-[#8C6A48] px-1.5 py-0.5 text-white" title={CSA_LIMITED_MESSAGE}>
            已达联盟约定销售量
          </span>
        ) : (
          <span className="text-[#8a8378]">剩余 {state.remaining} 份</span>
        )}
      </div>

      <div className="pointer-events-none relative z-10 flex items-start gap-3 px-4 pb-3 pt-2">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-lg font-semibold text-white shadow-sm"
          style={{ background: "linear-gradient(135deg, hsl(" + farm.hue + " 38% 42%), hsl(" + ((farm.hue + 30) % 360) + " 40% 30%))" }}
          aria-hidden="true"
        >
          {farm.name.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <Link
              href={"/shop/" + farm.id}
              className="pointer-events-auto min-w-0 truncate text-[18px] font-semibold leading-tight text-[#23272E] transition group-hover:text-[#2F7D4F]"
            >
              {farm.name}
            </Link>
            <span className="ml-auto shrink-0 whitespace-nowrap pt-0.5 text-[11px] text-[#767C85]">
              📍 {farm.city}·{farm.district}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
            {shares.map((s) => (
              <span key={s.id} className="rounded bg-[#EAF3EE] px-1.5 py-0.5 text-[#2F7D4F]" title={s.periodLabel}>
                {s.name}
              </span>
            ))}
            <span
              className={
                "rounded px-1.5 py-0.5 " +
                (farm.creditRating === "A"
                  ? "bg-[#EAF3EE] text-[#2F7D4F]"
                  : farm.creditRating === "B"
                    ? "bg-[#F7EFE3] text-[#8C6A48]"
                    : "bg-[#F5F2EA] text-[#767C85]")
              }
              title="联盟信用评级"
            >
              信用 {farm.creditRating}
            </span>
            {farm.csa ? (
              <span className="rounded bg-[#f7efe3] px-1.5 py-0.5 text-[#8C6A48]">CSA</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="pointer-events-none relative z-10 mt-auto flex items-end justify-between gap-2 border-t border-[#f2ede3] px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[12px] text-[#5F6672]">
            <span className="text-[#E08A2E]">★</span>
            <span className="font-semibold text-[#23272E]">{farm.rating.toFixed(1)}</span>
            <span className="truncate text-[11px] text-[#7a746a]">（线上 {online.toFixed(1)} / 线下 {offline.toFixed(1)}）</span>
          </div>
          <div className="mt-1 text-[11px] text-[#7a746a]">
            已认购 {state.sold}/{state.limit} 份 · 距您 {farm.distanceKm} km
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[11px] text-[#7a746a]">
            最低 <span className="text-[19px] font-semibold text-[#2F7D4F]"><span className="text-[12px]">¥</span>{(minPrice / 100).toFixed(0)}</span>
            <span className="text-[11px]"> /期</span>
          </div>
          {primaryShare ? (
            <Link
              href={"/shares/" + primaryShare.id}
              className="pointer-events-auto mt-0.5 inline-block text-[11px] text-[#2F7D4F] underline decoration-[#2F7D4F]/30 underline-offset-2 hover:decoration-[#2F7D4F]"
            >
              份额详情 ›
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
