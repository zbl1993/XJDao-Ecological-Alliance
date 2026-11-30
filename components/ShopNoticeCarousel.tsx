"use client";

import { useRef, useState } from "react";

export type ShopNotice = { icon: string; title: string; text: string };

/** 店铺卡片告示：多张卡片 + 侧滑杆 + 左右箭头（规划 §6.4 规则 3） */
export default function ShopNoticeCarousel({ notices }: { notices: ShopNotice[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [page, setPage] = useState(0);

  function step() {
    const el = ref.current;
    return el ? Math.max(160, el.clientWidth - 32) : 200;
  }
  function go(dir: number) {
    ref.current?.scrollBy({ left: dir * step(), behavior: "smooth" });
  }
  function onScroll() {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setPage(max <= 0 ? 0 : Math.min(notices.length - 1, Math.round((el.scrollLeft / max) * (notices.length - 1))));
  }

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">店铺告示</h2>
        <span className="text-[10px] text-[#8a8378]">{notices.length} 张</span>
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-white to-transparent" aria-hidden="true" />
        <div ref={ref} onScroll={onScroll} className="eco-scroll-thin flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2">
        {notices.map((notice, i) => (
          <div
            key={notice.title + i}
            className={
              "flex min-w-[160px] max-w-[160px] snap-start flex-col gap-1 rounded-lg border px-2.5 py-2 text-[11px] leading-5 " +
              (i % 3 === 0
                ? "border-[#e3ecdd] bg-[#F6FAF3] text-[#4b6a4f]"
                : i % 3 === 1
                  ? "border-[#f0e6d6] bg-[#FDF9F2] text-[#7a5f3f]"
                  : "border-[#ece6da] bg-[#FBF8F2] text-[#5F6672]")
            }
          >
            <span className="flex items-center gap-1 text-[10px] font-semibold">
              <span aria-hidden="true">{notice.icon}</span>
              {notice.title}
            </span>
            <span className="line-clamp-4">{notice.text}</span>
          </div>
        ))}
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {notices.map((_, i) => (
            <span key={i} aria-hidden="true" className={"h-1 rounded-full transition-all " + (i === page ? "w-3 bg-[#2F7D4F]" : "w-1 bg-[#d8d2c6]")} />
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => go(-1)} aria-label="上一张告示" className="flex h-5 w-5 items-center justify-center rounded-full border border-[#e5dfd2] bg-white text-[11px] text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F]">
            ‹
          </button>
          <button type="button" onClick={() => go(1)} aria-label="下一张告示" className="flex h-5 w-5 items-center justify-center rounded-full border border-[#e5dfd2] bg-white text-[11px] text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F]">
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
