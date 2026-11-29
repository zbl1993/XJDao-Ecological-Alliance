import Link from "next/link";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

function fmt(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

export default async function FeedPage({ searchParams }: { searchParams: Promise<{ post?: string }> }) {
  const { post } = await searchParams;
  const db = readDb();
  const posts = [...db.mock.posts].sort((a, b) => b.createdAt - a.createdAt);
  const highlight = typeof post === "string" ? post : "";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-[#0f172a]">乡建DAO 帖子流（mock）</h1>
          <p className="mt-1 text-sm text-[#64748b]">这里能看到从生态联盟同步过来的帖子，用于人工验收 D3。</p>
        </div>
        <Link href="/" className="rounded border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs text-[#475569] hover:border-[#2F7D4F]">
          返回生态联盟
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white py-16 text-center text-sm text-[#94a3b8]">
          还没有帖子。回首页「联盟动态」点一次「发布到 乡建DAO」。
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => {
            const author = db.mock.users.find((u) => u.sub === p.sub);
            const isNew = p.uri === highlight;
            return (
              <article key={p.uri} className={"rounded-xl border bg-white p-4 " + (isNew ? "border-[#2F7D4F] ring-2 ring-[#2F7D4F]/20" : "border-[#e2e8f0]")}>
                <div className="mb-1 flex items-center gap-2 text-xs text-[#64748b]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EAF3EE] text-[11px] font-semibold text-[#2F7D4F]">
                    {(author?.name ?? p.sub).slice(0, 1)}
                  </span>
                  <span className="font-medium text-[#0f172a]">{author?.handle ?? p.sub}</span>
                  <span>· {fmt(p.createdAt)}</span>
                  {isNew ? <span className="rounded bg-[#EAF3EE] px-1.5 py-0.5 text-[11px] text-[#2F7D4F]">刚刚同步</span> : null}
                </div>
                <p className="text-sm leading-6 text-[#0f172a]">{p.text}</p>
                {p.article ? <div className="mt-1 text-xs text-[#2563eb]">{String(p.article.url ?? "")}</div> : null}
                <div className="mt-2 break-all font-mono text-[10px] text-[#94a3b8]">uri: {p.uri} · cid: {p.cid}</div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
