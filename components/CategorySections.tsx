"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductArt from "@/components/ProductArt";
import type { Cat1Data, CatItemData } from "@/components/types";

function rankItem(item: CatItemData, month: number): number {
  if (item.count === 0) return 3;
  return item.seasonMonths.includes(month) ? 0 : 1;
}

function sortItems(items: CatItemData[], month: number): CatItemData[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const ra = rankItem(a.item, month);
      const rb = rankItem(b.item, month);
      if (ra !== rb) return ra - rb;
      return a.index - b.index;
    })
    .map((x) => x.item);
}

export default function CategorySections({
  cat1,
  onTip,
  market = "eco",
  onPick,
}: {
  cat1: Cat1Data;
  onTip: (message: string) => void;
  market?: "eco" | "rural";
  /** P4 店铺内使用：点击三级目录改为店内筛选，不跳转到市场级 P3 */
  onPick?: (item: CatItemData) => void;
}) {
  const router = useRouter();
  const month = new Date().getMonth() + 1;
  const groups = cat1.children.filter((group) => group.items.some((item) => item.count > 0));

  if (groups.length === 0) {
    return (
      <div className="mt-4 eco-card px-6 py-14 text-center">
        <p className="text-sm text-[#5F6672]">
          「{cat1.name}」在{market === "eco" ? "生态市场" : "农家市场"}暂无供给，换个分类或切换市场看看。
        </p>
        <Link href={"/?market=" + (market === "eco" ? "rural" : "eco")} className="eco-btn eco-btn-primary mt-4">
          切换到{market === "eco" ? "农家市场" : "生态市场"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      {groups.map((group) => {
        const items = sortItems(group.items, month);
        return (
          <section key={group.id} className="eco-card p-4">
            <div className="mb-3 flex items-baseline gap-3">
              <h2 className="text-[20px] font-semibold text-[#23272E]">{group.name}</h2>
              <span className="text-xs text-[#767C85]">{items.length} 个三级目录</span>
            </div>
            <div className="grid grid-cols-8 gap-x-3 gap-y-4">
              {items.map((item) => {
                const soldOut = item.count === 0;
                return (
                  <button
                    key={item.name}
                    type="button"
                    title={soldOut ? "该目录商品已售空" : "在售 " + item.count + " 件"}
                    onClick={() => {
                      if (soldOut) {
                        onTip("该目录商品已售空");
                        return;
                      }
                      if (onPick) {
                        onPick(item);
                        return;
                      }
                      router.push("/category/" + encodeURIComponent(item.name) + (market === "rural" ? "?market=rural" : ""));
                    }}
                    className="group flex flex-col items-center gap-1"
                  >
                    <div className={"transition group-hover:scale-105 " + (soldOut ? "opacity-40 grayscale" : "")}>
                      <ProductArt id={item.name} name={item.name} cat3={item.name} size={72} />
                    </div>
                    <span className={"text-[12.5px] leading-tight " + (soldOut ? "text-[#767C85]" : "text-[#23272E]")}>
                      {item.name}
                    </span>
                    <span
                      className={
                        "rounded px-1 text-[11px] leading-4 " +
                        (soldOut ? "bg-[#f0ece2] text-[#767C85]" : "bg-[#EAF3EE] text-[#2F7D4F]")
                      }
                    >
                      {soldOut ? "已售空" : "在售 " + item.count + " 件"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
