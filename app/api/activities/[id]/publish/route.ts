import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { publishActivity } from "@/lib/posts";
import { truncateGraphemes } from "@/lib/util";
import { currentSession, safeNextPath } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { next?: string };
  const nextPath = safeNextPath(body.next ?? "/");

  const db = readDb();
  const activity = db.activities.find((a) => a.id === id);
  if (!activity) {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "活动不存在" } }, { status: 404 });
  }
  if (activity.publish?.status === "synced" && activity.publish.uri && activity.publish.postUrl) {
    // 幂等回放：确保 mock 帖子库里确实存在这条帖子（云端并发写入可能丢过一次），缺了就补齐
    const uri = activity.publish.uri;
    if (!db.mock.posts.some((p) => p.uri === uri)) {
      const poster = db.users.find((u) => u.id === session.userId);
      await mutate((d) => {
        if (!d.mock.posts.some((p) => p.uri === uri)) {
          d.mock.posts.push({
            uri,
            cid: activity.publish!.cid ?? "cid_backfill",
            text: truncateGraphemes(activity.title + "：" + activity.summary, 280),
            article: null,
            sub: poster?.sub ?? "aaron",
            createdAt: Date.now(),
            idemKey: activity.publish!.key ?? uri,
          });
        }
      });
    }
    return NextResponse.json({
      ok: true,
      data: { uri: activity.publish.uri, cid: activity.publish.cid, postUrl: activity.publish.postUrl, cached: true },
    });
  }

  if (!activity.publish?.key) {
    const key = crypto.randomUUID();
    await mutate((d) => {
      const a = d.activities.find((x) => x.id === id);
      if (a) a.publish = { ...(a.publish ?? { status: "idle" as const }), key };
    });
  }
  const fresh = readDb();
  const freshActivity = fresh.activities.find((a) => a.id === id);
  const freshSession = fresh.sessions.find((s) => s.id === session.id);
  if (!freshActivity || !freshSession) {
    return NextResponse.json({ ok: false, error: { code: "session_lost", message: "会话已失效，请重新登录" } }, { status: 401 });
  }

  const result = await publishActivity(freshActivity, freshSession);
  if (!result.ok) {
    if (result.code === "need_scope") {
      const authorizeUrl =
        "/api/auth/start?next=" +
        encodeURIComponent(nextPath) +
        "&scopes=" +
        encodeURIComponent("identity profile posts:write");
      return NextResponse.json({
        ok: false,
        error: { code: "need_scope", message: "需要发帖授权", authorizeUrl },
      });
    }
    await mutate((d) => {
      const a = d.activities.find((x) => x.id === id);
      if (a) a.publish = { ...(a.publish ?? { status: "idle" as const }), status: "failed", error: result.message, at: Date.now() };
    });
    return NextResponse.json(
      { ok: false, error: { code: result.code, message: result.message } },
      { status: typeof result.code === "number" ? result.code : 500 },
    );
  }

  await mutate((d) => {
    const a = d.activities.find((x) => x.id === id);
    if (!a) return;
    a.publish = {
      status: "synced",
      key: result.key,
      uri: result.data.uri,
      cid: result.data.cid,
      postUrl: result.data.post_url,
      at: Date.now(),
    };
    d.publishRecords.push({
      id: "pub_" + Math.random().toString(16).slice(2),
      activityId: id,
      uri: result.data.uri,
      cid: result.data.cid,
      postUrl: result.data.post_url,
      at: Date.now(),
      key: result.key,
    });
  });

  return NextResponse.json({
    ok: true,
    data: { uri: result.data.uri, cid: result.data.cid, postUrl: result.data.post_url },
  });
}
