"use client";

import { useMemo, useState } from "react";

export type DeliveryPeriod = {
  index: number;
  date: string;
  month: number;
  year: number;
  day: number;
  status: "delivered" | "upcoming";
};

export default function DeliveryCalendar({ periods }: { periods: DeliveryPeriod[] }) {
  const months = useMemo(() => {
    const seen = new Set<string>();
    const list: { key: string; year: number; month: number }[] = [];
    for (const p of periods) {
      const key = p.year + "-" + p.month;
      if (!seen.has(key)) {
        seen.add(key);
        list.push({ key, year: p.year, month: p.month });
      }
    }
    return list;
  }, [periods]);

  const [cursor, setCursor] = useState(0);
  const current = months[cursor];
  const delivered = periods.filter((p) => p.status === "delivered").length;
  const progress = periods.length > 0 ? Math.round((delivered / periods.length) * 100) : 0;
  if (!current) return <div className="text-sm text-[#767C85]">暂无配送计划</div>;
  const dayPeriods = periods.filter((p) => p.year === current.year && p.month === current.month);

  return (
    <div className="rounded-xl border border-[#f0ece2] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-[#23272E]">
            {current.year} 年 {current.month} 月 · 配送日历
          </div>
          <div className="mt-0.5 text-[11px] text-[#7a746a]">已配送 {delivered} / {periods.length} 期</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={cursor === 0}
            onClick={() => setCursor((c) => Math.max(0, c - 1))}
            className="rounded-lg border border-[#e5dfd2] bg-white px-2.5 py-1 text-xs text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F] disabled:opacity-40"
          >
            ‹ 上一月
          </button>
          <span className="text-[11px] text-[#7a746a]">{cursor + 1}/{months.length}</span>
          <button
            type="button"
            disabled={cursor >= months.length - 1}
            onClick={() => setCursor((c) => Math.min(months.length - 1, c + 1))}
            className="rounded-lg border border-[#e5dfd2] bg-white px-2.5 py-1 text-xs text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F] disabled:opacity-40"
          >
            下一月 ›
          </button>
        </div>
      </div>

      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F1EDE3]">
        <div className="h-full rounded-full bg-[#2F7D4F] transition-all" style={{ width: progress + "%" }} />
      </div>

      <div className="grid grid-cols-6 gap-2">
        {dayPeriods.map((p) => (
          <div
            key={p.index}
            className={
              "rounded-xl border px-2 py-2.5 text-center transition " +
              (p.status === "delivered"
                ? "border-[#ece6da] bg-[#FBF8F2] text-[#7a746a]"
                : "border-[#2F7D4F]/30 bg-[#F3F8F4] text-[#2F7D4F] hover:border-[#2F7D4F]")
            }
          >
            <div className="text-[10px] opacity-70">第 {p.index} 期</div>
            <div className="mt-0.5 text-lg font-semibold leading-none">{String(p.day).padStart(2, "0")}</div>
            <div className="mt-0.5 text-[10px]">{p.month} 月</div>
            <div className={"mt-1 inline-block rounded-full px-1.5 py-0.5 text-[10px] " + (p.status === "delivered" ? "bg-[#EFEBE0] text-[#7a746a]" : "bg-[#2F7D4F] text-white")}>
              {p.status === "delivered" ? "已配送" : "待配送"}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[#7a746a]">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#2F7D4F]" /> 待配送</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#8a8378]" /> 已配送</span>
        <span>共 {periods.length} 期 · 演示环境为模拟配送计划，实际日期以农场确认为准。</span>
      </div>
    </div>
  );
}
