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
  if (!current) return <div className="text-sm text-[#767C85]">暂无配送计划</div>;
  const dayPeriods = periods.filter((p) => p.year === current.year && p.month === current.month);

  return (
    <div className="rounded-md border border-[#f0ece2] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-medium text-[#23272E]">
          {current.year} 年 {current.month} 月 · 配送日历
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={cursor === 0}
            onClick={() => setCursor((c) => Math.max(0, c - 1))}
            className="rounded border border-[#d8d2c6] px-2 py-0.5 text-xs disabled:opacity-40"
          >
            ‹ 上一月
          </button>
          <span className="text-xs text-[#767C85]">{cursor + 1}/{months.length}</span>
          <button
            type="button"
            disabled={cursor >= months.length - 1}
            onClick={() => setCursor((c) => Math.min(months.length - 1, c + 1))}
            className="rounded border border-[#d8d2c6] px-2 py-0.5 text-xs disabled:opacity-40"
          >
            下一月 ›
          </button>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {dayPeriods.map((p) => (
          <div
            key={p.index}
            className={
              "rounded-md border px-2 py-2 text-center text-xs " +
              (p.status === "delivered"
                ? "border-[#ece6da] bg-[#FBF8F2] text-[#767C85]"
                : "border-[#2F7D4F] bg-[#EAF3EE] text-[#2F7D4F]")
            }
          >
            <div className="text-[11px]">第 {p.index} 期</div>
            <div className="mt-0.5 text-sm font-semibold">{p.date.slice(5).replace("-", "/")}</div>
            <div className="mt-0.5">{p.status === "delivered" ? "已配送" : "待配送"}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 text-[11px] text-[#767C85]">共 {periods.length} 期；演示环境为模拟配送计划，实际日期以农场确认为准。</div>
    </div>
  );
}
