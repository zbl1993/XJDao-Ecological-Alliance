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

function LeafIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 4c0 8.5-4.6 13-11.3 13H5.2C5.2 9.4 10.4 4 20 4Z" />
      <path d="M4 21c2.2-5.2 6.1-8.7 11.4-10.6" strokeLinecap="round" />
    </svg>
  );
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
      <div className="home-sections">
        <div className="eco-card home-empty-cat">
          <p>
            「{cat1.name}」在{market === "eco" ? "生态市场" : "农家市场"}暂无供给，换个分类或切换市场看看。
          </p>
          <Link href={"/?market=" + (market === "eco" ? "rural" : "eco")} className="home-btn home-btn-cream mt-4 inline-flex">
            切换到{market === "eco" ? "农家市场" : "生态市场"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="home-sections">
      {groups.map((group, groupIndex) => {
        const items = sortItems(group.items, month);
        return (
          <section key={group.id + "-" + groupIndex} className="eco-card home-section">
            <div className="home-sec-head">
              <span className="home-sec-glyph" aria-hidden="true">
                <LeafIcon />
              </span>
              <h2 className="home-sec-title">{group.name}</h2>
              <span className="home-sec-meta">{items.length} 个三级目录</span>
              <span className="home-sec-line" aria-hidden="true" />
            </div>
            <div className="home-tile-grid">
              {items.map((item) => {
                const soldOut = item.count === 0;
                return (
                  <button
                    key={item.name}
                    type="button"
                    title={soldOut ? "该目录商品已售空" : "在售 " + item.count + " 件"}
                    aria-label={item.name + (soldOut ? "，已售空" : "，在售 " + item.count + " 件")}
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
                    className={"home-tile" + (soldOut ? " is-soldout" : "")}
                  >
                    <span className="home-tile-art">
                      <ProductArt id={item.name} name={item.name} cat3={item.name} size={74} radius={20} />
                    </span>
                    <span className="home-tile-name">{item.name}</span>
                    <span className="home-tile-stock">{soldOut ? "已售空" : "在售 " + item.count + " 件"}</span>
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
