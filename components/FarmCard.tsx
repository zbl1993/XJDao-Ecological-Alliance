import Link from "next/link";
import type { FarmData } from "@/components/types";

export default function FarmCard({ farm, compact = false }: { farm: FarmData; compact?: boolean }) {
  return (
    <Link
      href={"/shop/" + farm.id}
      className="eco-card group flex flex-col gap-2 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-[#2F7D4F]/30 hover:shadow-[0_10px_24px_rgba(47,125,79,0.12)]"
    >
      <div className="flex items-center gap-2.5">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-sm"
          style={{ background: "linear-gradient(135deg, hsl(" + farm.hue + " 38% 42%), hsl(" + ((farm.hue + 30) % 360) + " 40% 32%))" }}
        >
          {farm.name.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-[#23272E] group-hover:text-[#2F7D4F]">{farm.name}</span>
            <span
              className={
                "shrink-0 rounded px-1 py-0.5 text-[10px] " +
                (farm.market === "eco" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#f7efe3] text-[#8C6A48]")
              }
            >
              {farm.market === "eco" ? "生态" : "农家·未认证"}
            </span>
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[#767C85]">
            <span>📍 {farm.city}·{farm.district}</span>
            <span>{farm.distanceKm} km</span>
          </span>
        </span>
        <span className="shrink-0 text-sm text-[#b3ada1] transition group-hover:translate-x-0.5 group-hover:text-[#2F7D4F]">›</span>
      </div>
      <div className="flex flex-wrap items-center gap-1 text-[10px]">
        <span className="rounded bg-[#FBF8F2] px-1.5 py-0.5 text-[#5F6672]">好评 {farm.rating.toFixed(1)}</span>
        <span className="rounded bg-[#EAF3EE] px-1.5 py-0.5 text-[#2F7D4F]">信用 {farm.creditRating}</span>
        {farm.acceptsRice ? <span className="rounded bg-[#2F7D4F] px-1.5 py-0.5 text-white">稻米</span> : null}
        {farm.csa ? <span className="rounded bg-[#f7efe3] px-1.5 py-0.5 text-[#8C6A48]">CSA</span> : null}
      </div>
    </Link>
  );
}
