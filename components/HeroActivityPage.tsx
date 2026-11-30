"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import FieldIllustration from "@/components/FieldIllustration";
import type { ActivityData } from "@/components/types";

type Me = { handle: string; sub: string; scopes: string[] } | null;

export type PublishState = {
  status: "synced" | "failed";
  postUrl?: string;
  error?: string;
  needScopeUrl?: string;
};

function dateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/**
 * 一条联盟动态 = 主宣传图轮播中的一页，与宣传页同级。
 * 单页展示完整标题/摘要/发布时间与发布到乡建DAO的动作。
 */
export default function HeroActivityPage({
  activity,
  me,
  variant,
  total,
  state,
  pending,
  onPublish,
}: {
  activity: ActivityData;
  me: Me;
  variant: number;
  total: number;
  state?: PublishState;
  pending: boolean;
  onPublish: (activity: ActivityData) => void;
}) {
  const pathname = usePathname();
  const syncedUrl =
    state?.status === "synced" ? state.postUrl : activity.publish.status === "synced" ? activity.publish.postUrl : undefined;
  const needScopeUrl = state?.needScopeUrl;
  const error = state?.status === "failed" ? state.error : undefined;

  return (
    <div className={"home-hero-slide is-active home-hero-slide--activity activity-" + ((variant % 3) + 1)}>
      <FieldIllustration />
      <div className="home-hero-scrim" />

      <div className="home-hero-inner">
        <div className="home-activity-meta">
          <span className="home-activity-tag">联盟动态</span>
          <span>
            第 {variant + 1} / {total} 条
          </span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span className="home-activity-date">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <rect x="3.4" y="5" width="17.2" height="16" rx="2.4" />
              <path d="M3.4 10h17.2M8.2 3v4M15.8 3v4" />
            </svg>
            {dateLabel(activity.startsAt)}
          </span>
        </div>

        <h2 className="home-activity-title">{activity.title}</h2>
        <p className="home-activity-summary">{activity.summary}</p>

        <div className="home-activity-actions">
          {syncedUrl ? (
            <a href={syncedUrl} target="_blank" rel="noreferrer" className="home-sync-btn is-synced">
              已同步 · 查看帖子
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9.5 6 6 6-6 6" />
              </svg>
            </a>
          ) : !me ? (
            <Link href={"/api/auth/start?next=" + encodeURIComponent(pathname || "/")} className="home-sync-btn is-synced">
              登录后发布
            </Link>
          ) : (
            <button type="button" disabled={pending} onClick={() => onPublish(activity)} className="home-sync-btn">
              {pending ? "同步中…" : "发布到 乡建DAO"}
            </button>
          )}
          <span className="home-sync-note">可同步到乡建DAO · 幂等</span>
        </div>

        {needScopeUrl ? (
          <a href={needScopeUrl} className="mt-2 inline-block text-[10.5px] text-[#F0C88A] hover:underline">
            需要补充发帖授权 ›
          </a>
        ) : null}
        {error ? <p className="mt-2 text-[10.5px] text-[#F3B4A6]">{error}</p> : null}
      </div>
    </div>
  );
}
