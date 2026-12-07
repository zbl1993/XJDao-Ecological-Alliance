import crypto from "node:crypto";
import type { Activity, Session } from "@/lib/types";
import { truncateGraphemes } from "@/lib/util";
import { xjdaoConfig } from "@/lib/xjdao";

// 惰性取值：部署后 XJDAO_API_ORIGIN 可能为空，由 xjdaoConfig() 按平台 origin 推导

export type PublishResult =
  | { ok: true; data: { uri: string; cid: string; post_url: string }; key: string }
  | { ok: false; code: "need_scope" }
  | { ok: false; code: number; message: string; key: string };

export async function publishActivity(activity: Activity, session: Session): Promise<PublishResult> {
  if (!session.accessToken) {
    return { ok: false, code: 401, message: "令牌失效，请重新登录", key: activity.publish?.key || crypto.randomUUID() };
  }
  if (!session.scopes.includes("posts:write")) {
    return { ok: false, code: "need_scope" };
  }
  const key = activity.publish?.key || crypto.randomUUID();
  const text = truncateGraphemes(activity.title + "：" + activity.summary, 280);
  const body: Record<string, unknown> = { text };
  const publicBase = process.env.PUBLIC_SITE_URL || "";
  if (publicBase.startsWith("https://")) {
    body.article = {
      url: publicBase + "/activity/" + activity.id,
      title: activity.title,
      description: activity.summary.slice(0, 120),
    };
  }
  const r = await fetch(xjdaoConfig().api + "/v1/posts", {
    method: "POST",
    headers: {
      authorization: "Bearer " + session.accessToken,
      "content-type": "application/json",
      "idempotency-key": key,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const txt = await r.text();
  if (r.status === 201) {
    return { ok: true, data: JSON.parse(txt) as { uri: string; cid: string; post_url: string }, key };
  }
  return { ok: false, code: r.status, message: txt.slice(0, 300), key };
}
