"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import FieldIllustration from "@/components/FieldIllustration";
import HeroActivityPage, { type PublishState } from "@/components/HeroActivityPage";
import type { ActivityData } from "@/components/types";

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

const TIP = "联盟宣传主页筹备中，演示环境先看首页内容";

type Me = { handle: string; sub: string; scopes: string[] } | null;

export default function HeroBanner({
  onTip,
  activities,
  me,
}: {
  onTip: (message: string) => void;
  activities: ActivityData[];
  me: Me;
}) {
  const pathname = usePathname();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [states, setStates] = useState<Record<string, PublishState>>({});

  const activityStart = SLIDES.length;
  const pageCount = SLIDES.length + activities.length;
  const isActivity = index >= activityStart && index < pageCount;
  const activity = isActivity ? activities[index - activityStart] : null;

  useEffect(() => {
    // 宣传页之间自动轮播；动态页有发布按钮，停在该页不自动翻走
    if (paused || isActivity) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % pageCount), 5000);
    return () => clearInterval(t);
  }, [paused, isActivity, pageCount]);

  async function publish(target: ActivityData) {
    setPending(target.id);
    try {
      const res = await fetch("/api/activities/" + encodeURIComponent(target.id) + "/publish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ next: pathname || "/" }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setStates((s) => ({ ...s, [target.id]: { status: "synced", postUrl: json.data?.postUrl } }));
        onTip("已同步到乡建DAO");
      } else if (json?.error?.code === "need_scope") {
        setStates((s) => ({ ...s, [target.id]: { status: "failed", needScopeUrl: json.error.authorizeUrl } }));
        onTip("需要补充发帖授权");
      } else {
        setStates((s) => ({
          ...s,
          [target.id]: { status: "failed", error: json?.error?.message || "发布失败，请稍后重试" },
        }));
        onTip(json?.error?.message || "发布失败");
      }
    } catch {
      setStates((s) => ({ ...s, [target.id]: { status: "failed", error: "网络错误，请重试" } }));
      onTip("网络错误，请重试");
    } finally {
      setPending(null);
    }
  }

  const slide = SLIDES[Math.min(index, SLIDES.length - 1)];

  return (
    <div
      className="relative h-[360px] w-full overflow-hidden rounded-lg text-white shadow-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {activity ? (
        <HeroActivityPage
          activity={activity}
          me={me}
          variant={index - activityStart}
          total={activities.length}
          state={states[activity.id]}
          pending={pending === activity.id}
          onPublish={publish}
        />
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="联盟宣传主页"
          onClick={() => onTip(TIP)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onTip(TIP);
            }
          }}
          className="absolute inset-0 cursor-pointer overflow-hidden"
          style={{ background: slide.bg }}
        >
          {index === 0 ? (
            <>
              <FieldIllustration />
              <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/10" />
            </>
          ) : (
            <div
              className="absolute inset-0 opacity-20"
              style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #fff 1px, transparent 1px)", backgroundSize: "26px 26px" }}
            />
          )}
          <div className="relative flex h-full flex-col justify-center gap-3 px-12 pb-14">
            <div className="text-[46px] font-semibold leading-none tracking-widest drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
              {slide.title}
            </div>
            <div className="text-lg text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">{slide.sub}</div>
            <div className="max-w-[520px] text-sm leading-6 text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
              {slide.desc}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="上一张"
        onClick={() => setIndex((i) => (i - 1 + pageCount) % pageCount)}
        className="absolute left-1 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#20261F]/60 text-lg leading-none text-white/90 shadow-[0_4px_14px_rgba(0,0,0,0.18)] backdrop-blur transition hover:border-white/35 hover:bg-[#20261F]/85 hover:text-white"
      >
        <span className="-mt-0.5">‹</span>
      </button>
      <button
        type="button"
        aria-label="下一张"
        onClick={() => setIndex((i) => (i + 1) % pageCount)}
        className="absolute right-1 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#20261F]/60 text-lg leading-none text-white/90 shadow-[0_4px_14px_rgba(0,0,0,0.18)] backdrop-blur transition hover:border-white/35 hover:bg-[#20261F]/85 hover:text-white"
      >
        <span className="-mt-0.5">›</span>
      </button>

      {!activity && activities.length > 0 ? (
        <button
          type="button"
          onClick={() => setIndex(activityStart)}
          className="absolute bottom-4 left-8 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/25 px-3 py-1 text-[11px] leading-none text-white/95 backdrop-blur transition hover:border-white/60 hover:bg-black/40"
          title="翻到联盟动态页"
        >
          <span aria-hidden="true">📣</span>
          联盟动态
          <span className="text-white/70">· {activities.length} 条</span>
          <span aria-hidden="true" className="text-white/70">›</span>
        </button>
      ) : null}

      <div className="absolute bottom-4 right-6 flex items-center gap-1 rounded-full bg-[#20261F]/80 px-2 py-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.18)] backdrop-blur">
        <button
          type="button"
          aria-label="上一张"
          onClick={() => setIndex((i) => (i - 1 + pageCount) % pageCount)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-white/90 transition hover:bg-white/20"
        >
          ‹
        </button>
        {Array.from({ length: pageCount }).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={
              i >= activityStart
                ? "第 " + (i + 1) + " 张：联盟动态 " + (i - activityStart + 1)
                : "第 " + (i + 1) + " 张"
            }
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className={
              "h-2.5 w-2.5 rounded-full transition " +
              (i === index ? "bg-white" : "bg-white/40 hover:bg-white/70")
            }
          />
        ))}
        <button
          type="button"
          aria-label="下一张"
          onClick={() => setIndex((i) => (i + 1) % pageCount)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-white/90 transition hover:bg-white/20"
        >
          ›
        </button>
      </div>
    </div>
  );
}
