import Link from "next/link";
import { readDb, ensureFresh } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "帖子流",
  description: "乡建DAO 模拟帖子流。",
};

export const dynamic = "force-dynamic";

function fmt(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

export default async function FeedPage({ searchParams }: { searchParams: Promise<{ post?: string }> }) {
  await ensureFresh();
  const { post } = await searchParams;
  const db = readDb();
  const posts = [...db.mock.posts].sort((a, b) => b.createdAt - a.createdAt);
  const highlight = typeof post === "string" ? post : "";
  const syncCount = posts.filter((p) => p.article).length;

  return (
    <div>
      <div className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#111827] via-[#182c24] to-[#2F7D4F] px-7 py-6 text-white shadow-[0_16px_40px_rgba(17,24,39,0.22)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 88% 15%, rgba(255,255,255,0.5) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 22px)" }}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/15 text-[11px] font-semibold text-white">乡</span>
              乡建DAO · 联盟活动同步
            </div>
            <h1 className="mt-2 text-2xl font-semibold">乡建DAO 帖子流（mock）</h1>
            <p className="mt-1 max-w-[560px] text-xs leading-6 text-white/70">
              这里能看到从生态联盟同步过来的帖子，用于人工验收 D3：同一活动重发不产生新帖（幂等）。
            </p>
          </div>
          <Link href="/" className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#2F7D4F] transition hover:bg-[#EAF3EE]">
            返回生态联盟
          </Link>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white/15 px-3 py-1 text-white/85">帖子 {posts.length} 条</span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-white/85">含外链文章 {syncCount} 条</span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-white/60">mock 环境 · 数据可随时重置</span>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/80 px-6 py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF3EE] text-2xl">📝</div>
          <div className="text-sm text-[#475569]">还没有帖子。</div>
          <div className="mt-1 text-xs text-[#94a3b8]">回生态联盟首页，在「联盟动态」点一次「发布到乡建DAO」即可同步。</div>
          <Link href="/" className="mt-5 inline-block rounded-lg bg-[#2F7D4F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#266742]">
            去首页发布
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => {
            const author = db.mock.users.find((u) => u.sub === p.sub);
            const isNew = p.uri === highlight;
            const fromAlliance = Boolean(p.article);
            return (
              <article
                key={p.uri}
                className={
                  "rounded-2xl border bg-white p-4 transition " +
                  (isNew ? "border-[#2F7D4F] ring-2 ring-[#2F7D4F]/20" : "border-[#e2e8f0] hover:border-[#cbd5e1]")
                }
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2F7D4F] to-[#7fa568] text-xs font-semibold text-white">
                    {(author?.name ?? p.sub).slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-[#0f172a]">{author?.handle ?? p.sub}</span>
                      {fromAlliance ? <span className="rounded-full bg-[#EAF3EE] px-2 py-0.5 text-[10px] text-[#2F7D4F]">来自生态联盟</span> : null}
                      {isNew ? <span className="rounded-full bg-[#E08A2E] px-2 py-0.5 text-[10px] text-white">刚刚同步</span> : null}
                    </div>
                    <div className="text-[11px] text-[#94a3b8]">{fmt(p.createdAt)}</div>
                  </div>
                </div>

                <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-[#0f172a]">{p.text}</p>

                {p.article ? (
                  <div className="mt-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5">
                    <div className="text-[11px] text-[#64748b]">关联文章</div>
                    <div className="mt-0.5 truncate text-sm text-[#2563eb]">{String(p.article.title ?? p.article.url ?? "")}</div>
                    {p.article.url ? <div className="mt-0.5 truncate font-mono text-[10px] text-[#94a3b8]">{String(p.article.url)}</div> : null}
                  </div>
                ) : null}

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#f1f5f9] pt-2.5">
                  <div className="break-all font-mono text-[10px] text-[#94a3b8]">uri: {p.uri} · cid: {p.cid}</div>
                  {fromAlliance ? <span className="shrink-0 rounded bg-[#f1f5f9] px-2 py-0.5 text-[10px] text-[#64748b]">联盟同步 · 幂等</span> : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
