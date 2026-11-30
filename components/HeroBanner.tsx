"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import FieldIllustration from "@/components/FieldIllustration";
import HeroActivityPage, { type PublishState } from "@/components/HeroActivityPage";
import type { ActivityData } from "@/components/types";

const SLIDES = [
  {
    eyebrow: "生态联盟 · 参与式认证",
    title: "天下为公",
    sub: "守护边界，共同成长",
    desc: "生态联盟：让每一份当季食材都能追溯到它生长的土地。",
  },
  {
    eyebrow: "联盟活动 · 各地上新",
    title: "星星之火，可以燎原",
    sub: "联盟活动与各地上新",
    desc: "联盟动态可一键发布到乡建DAO，让更多人看见小农的四季。",
  },
  {
    eyebrow: "CSA 份额农园 · 按周配送",
    title: "应季而食",
    sub: "CSA 份额农园",
    desc: "按周配送，跟着节气吃菜；份额只对联盟生态农场开放。",
  },
];

const TIP = "联盟宣传主页筹备中，演示环境先看首页内容";

type Me = { handle: string; sub: string; scopes: string[] } | null;

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
    </svg>
  );
}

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
      className="home-hero"
      role="region"
      aria-roledescription="轮播"
      aria-label="联盟宣传与动态"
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
          className={
            "home-hero-slide is-active " +
            (index === 0 ? "home-hero-slide--field" : index === 1 ? "home-hero-slide--ember" : "home-hero-slide--season")
          }
          onClick={() => onTip(TIP)}
        >
          {index === 0 ? <FieldIllustration /> : null}
          {index === 2 ? (
            <svg className="home-hero-branch" viewBox="0 0 420 300" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
              <path d="M18 262C86 214 132 164 176 96c22-34 38-64 46-88" fill="none" stroke="#f0d9ab" strokeWidth="2.4" strokeLinecap="round" />
              <g fill="none" stroke="#f0d9ab" strokeWidth="2">
                <path d="M118 160c-30-6-48-20-56-42 26 2 46 14 56 42Z" />
                <path d="M150 120c-26-12-40-30-42-54 24 8 40 24 42 54Z" />
                <path d="M180 82c-18-16-26-36-22-60 20 14 30 32 22 60Z" />
                <path d="M134 186c26 6 48 2 66-12-22-10-46-6-66 12Z" />
                <path d="M96 216c24 12 48 14 70 4-20-14-46-14-70-4Z" />
              </g>
            </svg>
          ) : null}
          <div className="home-hero-scrim" />
          <div className="home-hero-inner">
            <span className="home-hero-eyebrow">{slide.eyebrow}</span>
            <h2 className="home-hero-title">{slide.title}</h2>
            <p className="home-hero-sub">{slide.sub}</p>
            <p className="home-hero-desc">{slide.desc}</p>
            <div className="home-hero-cta">
              {index === 0 ? (
                <>
                  <button
                    type="button"
                    className="home-btn home-btn-cream"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTip(TIP);
                    }}
                  >
                    走进联盟
                    <ArrowIcon />
                  </button>
                  <Link href="/legal/rules" className="home-btn home-btn-ghost-light" onClick={(e) => e.stopPropagation()}>
                    了解认证规则
                  </Link>
                </>
              ) : null}
              {index === 1 ? (
                <button
                  type="button"
                  className="home-btn home-btn-cream"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(activityStart);
                  }}
                >
                  查看联盟动态
                  <ArrowIcon />
                </button>
              ) : null}
              {index === 2 ? (
                <Link href="/csa" className="home-btn home-btn-cream" onClick={(e) => e.stopPropagation()}>
                  浏览份额农园
                  <ArrowIcon />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="上一张"
        onClick={() => setIndex((i) => (i - 1 + pageCount) % pageCount)}
        className="home-hero-arrow prev"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m14.5 6-6 6 6 6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="下一张"
        onClick={() => setIndex((i) => (i + 1) % pageCount)}
        className="home-hero-arrow next"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9.5 6 6 6-6 6" />
        </svg>
      </button>

      {!activity && activities.length > 0 ? (
        <button
          type="button"
          onClick={() => setIndex(activityStart)}
          className="home-hero-activity-pill"
          title="翻到联盟动态页"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="m3.6 11.2 17-7.4-7.2 17-2.2-7.2-7.6-2.4Z" />
          </svg>
          联盟动态
          <span className="home-pill-count">· {activities.length} 条</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9.5 6 6 6-6 6" />
          </svg>
        </button>
      ) : null}

      <div className="home-hero-controls">
        <button
          type="button"
          aria-label="上一张"
          onClick={() => setIndex((i) => (i - 1 + pageCount) % pageCount)}
          className="home-hero-ctrl"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m14.5 6-6 6 6 6" />
          </svg>
        </button>
        <div className="home-hero-dots" role="tablist" aria-label="轮播页码">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              data-kind={i >= activityStart ? "activity" : "promo"}
              aria-label={i >= activityStart ? "第 " + (i + 1) + " 张：联盟动态 " + (i - activityStart + 1) : "第 " + (i + 1) + " 张"}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="下一张"
          onClick={() => setIndex((i) => (i + 1) % pageCount)}
          className="home-hero-ctrl"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9.5 6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
