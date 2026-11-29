import Link from "next/link";
import type { FarmData } from "@/components/types";

export default function FarmCard({ farm, compact = false }: { farm: FarmData; compact?: boolean }) {
  return (
    <Link
      href={"/shop/" + farm.id}
      className="eco-card flex items-center gap-3 p-3 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
        style={{ background: "hsl(" + farm.hue + " 38% 42%)" }}
      >
        {farm.name.slice(0, 1)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-[#23272E]">{farm.name}</span>
          <span
            className={
              "shrink-0 rounded px-1 text-[10px] " +
              (farm.market === "eco" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#f7efe3] text-[#8C6A48]")
            }
          >
            {farm.market === "eco" ? "生态" : "农家·未认证"}
          </span>
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#767C85]">
          <span>📍 {farm.city}·{farm.district}</span>
          <span>{farm.distanceKm} km</span>
          <span>好评 {farm.rating.toFixed(1)}</span>
          {!compact && farm.csa ? <span className="text-[#E08A2E]">CSA</span> : null}
          <span className="rounded bg-[#EAF3EE] px-1 text-[10px] text-[#2F7D4F]" title="联盟信用评级">信用 {farm.creditRating}</span>
          {farm.acceptsRice ? <span className="rounded bg-[#2F7D4F] px-1 text-[10px] text-white">稻米</span> : null}
        </span>
      </span>
      <span className="text-xs text-[#767C85]">›</span>
    </Link>
  );
}
