"use client";

import { useEffect, useState } from "react";
import FieldIllustration from "@/components/FieldIllustration";

const SLIDES = [
  {
    title: "天下为公",
    sub: "守护边界，共同成长",
    desc: "生态联盟：让每一份当季食材都能追溯到它生长的土地。",
    bg: "linear-gradient(120deg, #245c3b 0%, #2F7D4F 55%, #7ba886 100%)",
  },
  {
    title: "星星之火，可以燎原",
    sub: "联盟活动与各地上新",
    desc: "联盟动态可一键发布到乡建DAO，让更多人看见小农的四季。",
    bg: "linear-gradient(120deg, #8C6A48 0%, #b08a5f 60%, #d9c39f 100%)",
  },
  {
    title: "应季而食",
    sub: "CSA 份额农园",
    desc: "按周配送，跟着节气吃菜；份额只对联盟生态农场开放。",
    bg: "linear-gradient(120deg, #33533f 0%, #5f7a4e 55%, #a8b98a 100%)",
  },
];

export default function HeroBanner({ onTip }: { onTip: (message: string) => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <div
      className="relative h-[330px] w-full cursor-pointer overflow-hidden rounded-lg text-white shadow-card"
      style={{ background: slide.bg }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => onTip("联盟宣传主页筹备中，演示环境先看首页内容")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onTip("联盟宣传主页筹备中，演示环境先看首页内容");
      }}
    >
      {index === 0 ? (
        <>
          <FieldIllustration />
          <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/10" />
        </>
      ) : (
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #fff 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
      )}
      <div className="relative flex h-full flex-col justify-center gap-3 px-10">
        <div className="text-[46px] font-semibold leading-none tracking-widest drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">{slide.title}</div>
        <div className="text-lg text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">{slide.sub}</div>
        <div className="max-w-[520px] text-sm leading-6 text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">{slide.desc}</div>
      </div>
      <div className="absolute bottom-4 right-6 flex items-center gap-2">
        <button
          type="button"
          aria-label="上一张"
          onClick={(e) => {
            e.stopPropagation();
            setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
          }}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-black/20 text-xs text-white/90 backdrop-blur transition hover:bg-black/35"
        >
          ‹
        </button>
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={"第 " + (i + 1) + " 张"}
            onClick={(e) => {
              e.stopPropagation();
              setIndex(i);
            }}
            className={"h-2 w-2 rounded-full " + (i === index ? "bg-white" : "bg-white/40")}
          />
        ))}
        <button
          type="button"
          aria-label="下一张"
          onClick={(e) => {
            e.stopPropagation();
            setIndex((i) => (i + 1) % SLIDES.length);
          }}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-black/20 text-xs text-white/90 backdrop-blur transition hover:bg-black/35"
        >
          ›
        </button>
      </div>
    </div>
  );
}
