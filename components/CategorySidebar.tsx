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
      <div className="eco-card sticky top-4 p-3">
        <div className="mb-2 flex items-center justify-between text-xs text-[#8C6A48]">
          <span>一级目录</span>
          <span title="一级目录由联盟统一设定，不可被销量/流量影响">联盟统一排序</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {categories.map((cat) => {
            const active = cat.id === activeId;
            const fullWidth = cat.name === "园艺农资";
            const empty = (cat.supply ?? 0) === 0;
            return (
              <button
                key={cat.id}
                type="button"
                disabled={empty}
                title={empty ? "该分类在当前市场暂无供给" : "联盟统一排序"}
                onClick={() => onSelect(cat.id)}
                className={
                  "rounded-md border px-2 py-2 text-xs leading-tight transition " +
                  (fullWidth ? "col-span-2 " : "") +
                  (empty
                    ? "cursor-not-allowed border-transparent bg-[#f5f2ea] text-[#b3ada1]"
                    : active
                      ? "border-[#2F7D4F] bg-[#EAF3EE] font-semibold text-[#2F7D4F]"
                      : "border-transparent bg-[#FBF8F2] text-[#23272E] hover:-translate-y-0.5 hover:border-[#d8d2c6]")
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
