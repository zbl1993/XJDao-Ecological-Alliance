import { NextRequest, NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { currentSession, setSessionCookie, safeNextPath } from "@/lib/session";
import { authorizeUrl, envScopes, newPkce } from "@/lib/xjdao";
import { newId } from "@/lib/util";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const next = safeNextPath(req.nextUrl.searchParams.get("next"));
  const scopes = (req.nextUrl.searchParams.get("scopes") || envScopes()).trim();
  const pkce = newPkce();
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
  const res = NextResponse.redirect(authorizeUrl(pkce.state, pkce.challenge, scopes), 302);
  setSessionCookie(res, sid);
  return res;
}
