"use client";

import { useEffect, useRef, useState } from "react";
import type { Cat1Data } from "@/components/types";

/** 首帧兜底：页头 + 页面上下留白约 206px（桌面宽度下的实测值）；挂载后按实际可用高度修正 */
const FALLBACK_MAX_HEIGHT = "calc(100vh - 206px)";
const BOTTOM_GAP = 16;

export default function CategorySidebar({
  categories,
  activeId,
  onSelect,
}: {
  categories: Cat1Data[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const asideRef = useRef<HTMLElement | null>(null);
  const [panelMaxHeight, setPanelMaxHeight] = useState(FALLBACK_MAX_HEIGHT);

  useEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;

    let frame = 0;
    const measure = () => {
      // aside 不吸顶：其 rect.top + scrollY 即“未吸顶”时卡片的文档位置，
      // 因此卡片最高高度 = 视口高度 - 页头及留白 - 底部留白，首屏正好完整可见。
      const restTop = aside.getBoundingClientRect().top + window.scrollY;
      const next = Math.max(Math.round(window.innerHeight - restTop - BOTTOM_GAP), 220);
      setPanelMaxHeight(next + "px");
    };
    const schedule = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };

    schedule();
    // 市场条/登录态等首帧后出现的内容会改变页头高度，稍后再校准一次
    const settle = window.setTimeout(measure, 400);
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, []);

  return (
    <aside ref={asideRef} className="home-cat-panel eco-card" aria-label="一级目录" style={{ maxHeight: panelMaxHeight }}>
      <div className="home-cat-head">
        <h2>一级目录</h2>
        <span className="home-cat-count">{categories.length}</span>
      </div>
      <div className="home-cat-grid" role="group" aria-label="选择一级目录">
        {categories.map((cat) => {
          const active = cat.id === activeId;
          const empty = (cat.supply ?? 0) === 0;
          return (
            <button
              key={cat.id}
              type="button"
              disabled={empty}
              aria-pressed={active}
              title={empty ? "该分类在当前市场暂无供给" : undefined}
              onClick={() => onSelect(cat.id)}
              className={
                "home-cat-item" +
                (empty ? " cursor-not-allowed opacity-50" : "") +
                (empty ? "" : "")
              }
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </aside>
  );
}