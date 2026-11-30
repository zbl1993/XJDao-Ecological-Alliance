"use client";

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

const THEMES = [
  "linear-gradient(112deg, rgba(15,40,25,0.95) 0%, rgba(23,60,38,0.86) 45%, rgba(23,60,38,0.42) 100%)",
  "linear-gradient(112deg, rgba(48,33,20,0.95) 0%, rgba(78,54,32,0.86) 45%, rgba(78,54,32,0.42) 100%)",
  "linear-gradient(112deg, rgba(31,44,27,0.95) 0%, rgba(56,74,42,0.86) 45%, rgba(56,74,42,0.42) 100%)",
];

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
    <div className="relative h-full w-full overflow-hidden text-white">
      <FieldIllustration />
      <div className="absolute inset-0" style={{ background: THEMES[variant % THEMES.length] }} />

      <div className="relative flex h-full flex-col justify-center px-12 pb-14">
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] leading-5 text-white/80">
          <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-[3px] tracking-[0.08em] text-white/95">
            联盟动态
          </span>
          <span>
            第 {variant + 1} / {total} 条
          </span>
          <span aria-hidden="true" className="text-white/40">·</span>
          <span>📅 {dateLabel(activity.startsAt)}</span>
        </div>

        <h2 className="mt-3 max-w-[440px] text-[32px] font-semibold leading-[1.2] drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
          {activity.title}
        </h2>
        <p className="mt-2.5 max-w-[470px] text-[13px] leading-6 text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]">
          {activity.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {syncedUrl ? (
            <a
              href={syncedUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/20 px-3.5 py-1.5 text-[11.5px] font-medium text-white backdrop-blur transition hover:bg-white/30"
            >
              已同步 · 查看帖子 ›
            </a>
          ) : !me ? (
            <a
              href={"/api/auth/start?next=" + encodeURIComponent(pathname || "/")}
              className="inline-flex items-center gap-1 rounded-full border border-white/50 bg-white/10 px-3.5 py-1.5 text-[11.5px] text-white backdrop-blur transition hover:bg-white/20"
            >
              登录后发布
            </a>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => onPublish(activity)}
              className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1.5 text-[11.5px] font-semibold text-[#1D3B2A] shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition hover:bg-[#EAF3EE] disabled:opacity-60"
            >
              {pending ? "同步中…" : "发布到 乡建DAO"}
            </button>
          )}
          <span className="text-[10.5px] text-white/60">可同步到乡建DAO · 幂等</span>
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
