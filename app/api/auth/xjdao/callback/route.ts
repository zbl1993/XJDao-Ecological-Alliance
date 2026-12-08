import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { currentSession, PENDING_TTL_MS, safeNextPath, setSessionCookie } from "@/lib/session";
import { requestBase } from "@/lib/base";
import { exchangeCode, userinfo } from "@/lib/xjdao";
import { newId } from "@/lib/util";
import { authLog, shortId } from "@/lib/auth-log";

export const dynamic = "force-dynamic";

function fail(req: NextRequest, code: string) {
  const url = new URL("/me", requestBase(req));
  url.searchParams.set("auth_error", code);
  return NextResponse.redirect(url, 302);
}

export async function GET(req: NextRequest) {
  await ensureFresh();
  const sp = req.nextUrl.searchParams;
  const error = sp.get("error");
  const code = sp.get("code");
  const state = sp.get("state");

  // 1) 先按 Cookie 找会话；找不到（隧道/CDP 丢 Cookie 的常见情况）再按 state 兜底。
  //    state 是我们自己签发、服务端一次性保存的值，用它反查会话等价于校验 CSRF token。
  let session = await currentSession();
  let foundBy: "cookie" | "state" | "none" = session ? "cookie" : "none";

  if ((!session || !session.pendingState || session.pendingState !== state) && state) {
    const db = readDb();
    const byState = db.sessions.find(
      (s) => s.pendingState && s.pendingState === state && Date.now() - s.createdAt <= PENDING_TTL_MS,
    );
    if (byState) {
      session = byState;
      foundBy = "state";
    }
  }

  authLog("callback", {
    sid: shortId(session?.id),
    state: shortId(state, 6),
    foundBy,
    hasError: Boolean(error),
    hasCode: Boolean(code),
  });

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
    authLog("callback_error_from_idp", { error });
    return fail(req, error === "access_denied" ? "denied" : "authorize_failed");
  }
  if (!session || !session.pendingState || !state || session.pendingState !== state) {
    // 重复回调（浏览器回退/重放）：这个会话已经登录过，state 已被消费，当成功处理，不弹红条
    if (session?.userId) {
      authLog("callback_duplicate_ok", { sid: shortId(session.id), foundBy });
      const res = NextResponse.redirect(new URL(safeNextPath(session.pendingNext), requestBase(req)), 302);
      setSessionCookie(res, session.id);
      return res;
    }
    authLog("callback_fail", { reason: "state_mismatch", sid: shortId(session?.id), foundBy });
    return fail(req, "state");
  }
  if (Date.now() - session.createdAt > PENDING_TTL_MS) {
    authLog("callback_fail", { reason: "pending_expired", sid: shortId(session.id) });
    return fail(req, "state");
  }
  if (!code) return fail(req, "missing_code");
  if (!session.pendingVerifier) {
    authLog("callback_fail", { reason: "no_verifier", sid: shortId(session.id) });
    return fail(req, "state");
  }

  const verifier = session.pendingVerifier;
  const next = safeNextPath(session.pendingNext);
  const pendingScopes = session.pendingScopes;
  const sid = session.id;

  // state 一次性消费
  await mutate((db) => {
    const s = db.sessions.find((x) => x.id === sid);
    if (s) {
      s.pendingState = null;
      s.pendingVerifier = null;
      s.pendingNext = null;
    }
  });

  let token;
  try {
    token = await exchangeCode(code, verifier);
  } catch (e) {
    authLog("callback_fail", { reason: "code_exchange", sid: shortId(sid), detail: String(e).slice(0, 120) });
    return fail(req, "code_used");
  }
  let info;
  try {
    info = await userinfo(token.access_token);
  } catch (e) {
    authLog("callback_fail", { reason: "userinfo", sid: shortId(sid), detail: String(e).slice(0, 120) });
    return fail(req, "userinfo");
  }

  const scopes = String(token.scope || pendingScopes || "")
    .split(/[ ,]+/)
    .filter(Boolean);
  const tokenExpiresAt = Date.now() + Number(token.expires_in || 900) * 1000;

  await mutate((db) => {
    const s = db.sessions.find((x) => x.id === sid);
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

  // 补发 sid：即使浏览器在跳转过程中丢了 Cookie，也要把会话钉回来
  const res = NextResponse.redirect(new URL(next, requestBase(req)), 302);
  setSessionCookie(res, sid);

  authLog("callback_login_ok", {
    sid: shortId(sid),
    foundBy,
    sub: info.sub,
    scopes,
    next,
    tokenExpiresAt,
  });
  return res;
}
