"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Toast from "@/components/Toast";
import type { ActivityData } from "@/components/types";

type Me = { handle: string; sub: string; scopes: string[] } | null;

type PublishState = {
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

export default function ActivityList({
  activities,
  heading = "联盟动态",
  farmName,
}: {
  activities: ActivityData[];
  heading?: string;
  farmName?: string;
}) {
  const pathname = usePathname();
  const [me, setMe] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [states, setStates] = useState<Record<string, PublishState>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setMe(j?.data ?? null))
      .catch(() => setMe(null))
      .finally(() => setLoaded(true));
  }, []);

  async function publish(activity: ActivityData) {
    setPending(activity.id);
    try {
      const res = await fetch("/api/activities/" + encodeURIComponent(activity.id) + "/publish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ next: pathname || "/" }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setStates((s) => ({ ...s, [activity.id]: { status: "synced", postUrl: json.data?.postUrl } }));
        setToast("已同步到乡建DAO");
      } else if (json?.error?.code === "need_scope") {
        setStates((s) => ({ ...s, [activity.id]: { status: "failed", needScopeUrl: json.error.authorizeUrl } }));
        setToast("需要补充发帖授权");
      } else {
        setStates((s) => ({
          ...s,
          [activity.id]: { status: "failed", error: json?.error?.message || "发布失败，请稍后重试" },
        }));
        setToast(json?.error?.message || "发布失败");
      }
    } catch {
      setStates((s) => ({ ...s, [activity.id]: { status: "failed", error: "网络错误，请重试" } }));
      setToast("网络错误，请重试");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="eco-card mt-4 p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">{heading}</h2>
        <span className="text-xs text-[#767C85]">活动可同步发布到乡建DAO · 幂等，重复发布不产生新帖</span>
      </div>
      <div className="space-y-3">
        {activities.length === 0 ? (
          <div className="rounded-md bg-[#FBF8F2] px-4 py-6 text-center text-sm text-[#767C85]">暂无活动</div>
        ) : null}
        {activities.map((activity) => {
          const state = states[activity.id];
          const syncedUrl = state?.status === "synced" ? state.postUrl : activity.publish.status === "synced" ? activity.publish.postUrl : undefined;
          const needScopeUrl = state?.needScopeUrl;
          return (
            <article key={activity.id} className="rounded-md border border-[#f0ece2] p-3">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className={"rounded px-1.5 py-0.5 text-[11px] " + (activity.scope === "alliance" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#f7efe3] text-[#8C6A48]")}>
                  {activity.scope === "alliance" ? "联盟" : farmName || "农场"}
                </span>
                <span className="text-xs text-[#767C85]">{dateLabel(activity.startsAt)}</span>
                <h3 className="text-sm font-medium text-[#23272E]">{activity.title}</h3>
              </div>
              <p className="mb-2 text-xs leading-5 text-[#5F6672]">{activity.summary}</p>
              <div className="flex flex-wrap items-center gap-2">
                {syncedUrl ? (
                  <a href={syncedUrl} target="_blank" rel="noreferrer" className="eco-btn eco-btn-ghost !py-1 text-xs">
                    已同步 · 查看帖子
                  </a>
                ) : !loaded ? (
                  <span className="text-xs text-[#767C85]">检查登录态…</span>
                ) : !me ? (
                  <a href={"/api/auth/start?next=" + encodeURIComponent(pathname || "/")} className="eco-btn eco-btn-ghost !py-1 text-xs">
                    登录后发布
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={pending === activity.id}
                    onClick={() => publish(activity)}
                    className="eco-btn eco-btn-primary !py-1 text-xs"
                  >
                    {pending === activity.id ? "同步中…" : "发布到 乡建DAO"}
                  </button>
                )}
                {needScopeUrl ? (
                  <a href={needScopeUrl} className="eco-btn eco-btn-amber !py-1 text-xs">
                    需要授权发帖
                  </a>
                ) : null}
                {state?.status === "failed" && state.error ? (
                  <span className="text-xs text-[#c0392b]">{state.error}</span>
                ) : null}
                {!me ? <span className="text-xs text-[#767C85]">（登录后可同步）</span> : null}
              </div>
            </article>
          );
        })}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </section>
  );
}
