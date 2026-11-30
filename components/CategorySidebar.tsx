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
    <aside ref={asideRef} className="w-[288px] shrink-0">
      <div className="eco-card sticky top-4 flex flex-col p-3" style={{ maxHeight: panelMaxHeight }}>
        <div className="mb-2 shrink-0 text-xs text-[#8C6A48]">一级目录</div>
        <div className="eco-scroll-thin grid min-h-0 grid-cols-[repeat(2,104px)] justify-center gap-x-4 gap-y-3 overflow-y-auto">
          {categories.map((cat) => {
            const active = cat.id === activeId;
            const empty = (cat.supply ?? 0) === 0;
            return (
              <button
                key={cat.id}
                type="button"
                disabled={empty}
                title={empty ? "该分类在当前市场暂无供给" : undefined}
                onClick={() => onSelect(cat.id)}
                className={
                  "flex h-[27px] w-[104px] items-center justify-center rounded-full border px-2 text-[12.5px] leading-none transition " +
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