"use client";

import type { Cat1Data } from "@/components/types";

export default function CategorySidebar({
  categories,
  activeId,
  onSelect,
}: {
  categories: Cat1Data[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <aside className="w-[220px] shrink-0">
      <div className="eco-card sticky top-4 flex h-[calc(100vh-2rem)] flex-col p-3">
        <div className="mb-2 flex shrink-0 items-center justify-between text-xs text-[#8C6A48]">
          <span>一级目录</span>
          <span title="一级目录由联盟统一设定，不可被销量/流量影响">联盟统一排序</span>
        </div>
        <div className="eco-scroll-thin flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
          {categories.map((cat) => {
            const active = cat.id === activeId;
            const empty = (cat.supply ?? 0) === 0;
            return (
              <button
                key={cat.id}
                type="button"
                disabled={empty}
                title={empty ? "该分类在当前市场暂无供给" : "联盟统一排序"}
                onClick={() => onSelect(cat.id)}
                className={
                  "flex min-h-[34px] flex-1 items-center justify-center rounded-md border px-2 text-[13px] leading-tight transition " +
                  (empty
                    ? "cursor-not-allowed border-transparent bg-[#f5f2ea] text-[#8a8378]"
                    : active
                      ? "border-[#2F7D4F] bg-[#EAF3EE] font-semibold text-[#2F7D4F]"
                      : "border-transparent bg-[#FBF8F2] text-[#23272E] hover:border-[#d8d2c6] hover:bg-[#f7f3ea]")
                }
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
