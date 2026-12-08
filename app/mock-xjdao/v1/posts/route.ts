import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { truncateGraphemes } from "@/lib/util";
import { appBase } from "@/lib/base";

export const dynamic = "force-dynamic";

function originFor(_req: NextRequest): string {
  return appBase();
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const db = readDb();
  const record = db.mock.tokens.find((t) => t.token === token);
  if (!record || record.expiresAt < Date.now()) {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }
  if (!record.scopes.includes("posts:write")) {
    return NextResponse.json({ error: "insufficient_scope", scope: "posts:write" }, { status: 403 });
  }
  const idemKey = req.headers.get("idempotency-key");
  if (!idemKey) {
    return NextResponse.json({ error: "idempotency_key_required" }, { status: 400 });
  }
  const body = (await req.json().catch(() => null)) as { text?: string; article?: Record<string, unknown> } | null;
  if (!body || typeof body.text !== "string" || body.text.trim().length === 0) {
    return NextResponse.json({ error: "invalid_request", error_description: "text required" }, { status: 422 });
  }
  const text = body.text.trim();
  if (Array.from(text).length > 300) {
    return NextResponse.json({ error: "text_too_long", error_description: "最多 300 字素" }, { status: 422 });
  }
  const article = body.article ?? null;
  if (article) {
    const url = article.url;
    if (typeof url !== "string" || !url.startsWith("https://")) {
      return NextResponse.json({ error: "invalid_article", error_description: "article.url 必须为 HTTPS" }, { status: 422 });
    }
  }

  const existing = db.mock.posts.find((p) => p.idemKey === idemKey);
  if (existing) {
    const same = existing.text === text && JSON.stringify(existing.article ?? null) === JSON.stringify(article);
    if (!same) {
      return NextResponse.json({ error: "idempotency_conflict" }, { status: 409 });
    }
    return NextResponse.json(
      { uri: existing.uri, cid: existing.cid, post_url: originFor(req) + "/mock-xjdao/feed?post=" + encodeURIComponent(existing.uri) },
      { status: 201 },
    );
  }

  const id = "post_" + Math.random().toString(16).slice(2, 12);
  const uri = "xjdao://post/" + id;
  const cid = "cid_" + Math.random().toString(16).slice(2, 14);
  const postUrl = originFor(req) + "/mock-xjdao/feed?post=" + encodeURIComponent(uri);
  const post = {
    uri,
    cid,
    text: truncateGraphemes(text, 300),
    article,
    sub: record.sub,
    createdAt: Date.now(),
    idemKey,
  };
  await mutate((d) => {
    d.mock.posts.push(post);
  });
  return NextResponse.json({ uri, cid, post_url: postUrl }, { status: 201 });
}
