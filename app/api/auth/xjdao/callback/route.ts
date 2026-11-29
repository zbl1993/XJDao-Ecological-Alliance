import { NextRequest, NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { currentSession, PENDING_TTL_MS, safeNextPath } from "@/lib/session";
import { requestBase } from "@/lib/base";
import { exchangeCode, userinfo } from "@/lib/xjdao";
import { newId } from "@/lib/util";

export const dynamic = "force-dynamic";

function fail(req: NextRequest, code: string) {
  const url = new URL("/me", requestBase(req));
  url.searchParams.set("auth_error", code);
  return NextResponse.redirect(url, 302);
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const error = sp.get("error");
  const code = sp.get("code");
  const state = sp.get("state");
  const session = await currentSession();

  if (error) {
    if (session) {
      await mutate((db) => {
        const s = db.sessions.find((x) => x.id === session.id);
        if (s) {
          s.pendingState = null;
          s.pendingVerifier = null;
          s.pendingNext = null;
        }
      });
    }
    return fail(req, error === "access_denied" ? "denied" : "authorize_failed");
  }
  if (!session || !session.pendingState || !state || session.pendingState !== state) return fail(req, "state");
  if (Date.now() - session.createdAt > PENDING_TTL_MS) return fail(req, "state");
  if (!code) return fail(req, "missing_code");
  if (!session.pendingVerifier) return fail(req, "state");

  const verifier = session.pendingVerifier;
  const next = safeNextPath(session.pendingNext);
  const pendingScopes = session.pendingScopes;

  // state 一次性消费
  await mutate((db) => {
    const s = db.sessions.find((x) => x.id === session.id);
    if (s) {
      s.pendingState = null;
      s.pendingVerifier = null;
      s.pendingNext = null;
    }
  });

  let token;
  try {
    token = await exchangeCode(code, verifier);
  } catch {
    return fail(req, "code_used");
  }
  let info;
  try {
    info = await userinfo(token.access_token);
  } catch {
    return fail(req, "userinfo");
  }

  const scopes = String(token.scope || pendingScopes || "")
    .split(/[ ,]+/)
    .filter(Boolean);
  const tokenExpiresAt = Date.now() + Number(token.expires_in || 900) * 1000;

  await mutate((db) => {
    const s = db.sessions.find((x) => x.id === session.id);
    if (!s) return;
    let user = db.users.find((u) => u.sub === info.sub);
    if (!user) {
      user = {
        id: newId("user_"),
        sub: info.sub,
        handle: info.handle || info.sub,
        displayName: info.handle || info.sub,
        avatarHue: (info.sub.length * 47) % 360,
        createdAt: Date.now(),
      };
      db.users.push(user);
    } else {
      user.handle = info.handle || user.handle;
    }
    s.userId = user.id;
    s.accessToken = token.access_token;
    s.scopes = scopes;
    s.tokenExpiresAt = tokenExpiresAt;
    s.pendingScopes = null;
  });

  return NextResponse.redirect(new URL(next, requestBase(req)), 302);
}
