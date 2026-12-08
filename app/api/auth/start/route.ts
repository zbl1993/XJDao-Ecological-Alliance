import { NextRequest, NextResponse } from "next/server";
import { mutate, ensureFresh } from "@/lib/db";
import { currentSession, setSessionCookie, safeNextPath } from "@/lib/session";
import { authorizeUrl, configIssues, envScopes, newPkce } from "@/lib/xjdao";
import { newId } from "@/lib/util";
import { authLog, shortId } from "@/lib/auth-log";

export const dynamic = "force-dynamic";

/** 真实模式配置不完整时，不要抛 500，而是明确告诉调用方缺哪几项（不含密钥）。 */
function configError() {
  return NextResponse.json(
    {
      error: "xjdao_config_invalid",
      issues: configIssues(),
      hint: "把 .qa/env/real.env 补齐后重启真实模式实例（node scripts/run-real.mjs）",
    },
    { status: 503 },
  );
}

export async function GET(req: NextRequest) {
  await ensureFresh();
  if (configIssues().length) return configError();

  const next = safeNextPath(req.nextUrl.searchParams.get("next"));
  const scopes = (req.nextUrl.searchParams.get("scopes") || envScopes()).trim();
  const pkce = newPkce();
  const target = authorizeUrl(pkce.state, pkce.challenge, scopes);
  const existing = await currentSession();
  let sid: string;
  if (existing) {
    sid = existing.id;
    await mutate((db) => {
      const s = db.sessions.find((x) => x.id === sid);
      if (!s) return;
      s.pendingState = pkce.state;
      s.pendingVerifier = pkce.verifier;
      s.pendingNext = next;
      s.pendingScopes = scopes;
      s.createdAt = Date.now();
    });
  } else {
    sid = newId("sess_");
    await mutate((db) => {
      db.sessions.push({
        id: sid,
        userId: null,
        accessToken: null,
        scopes: [],
        tokenExpiresAt: null,
        pendingState: pkce.state,
        pendingVerifier: pkce.verifier,
        pendingNext: next,
        pendingScopes: scopes,
        createdAt: Date.now(),
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      });
    });
  }
  const res = NextResponse.redirect(target, 302);
  setSessionCookie(res, sid);
  authLog("start", { sid: shortId(sid), state: shortId(pkce.state, 6), next, reusedSession: Boolean(existing) });
  return res;
}
