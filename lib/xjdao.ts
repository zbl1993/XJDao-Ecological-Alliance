import crypto from "node:crypto";
import { b64url } from "@/lib/util";

const FRONT = process.env.XJDAO_FRONTEND_ORIGIN || "http://127.0.0.1:3000/mock-xjdao";
const API = process.env.XJDAO_API_ORIGIN || "http://127.0.0.1:3000/mock-xjdao";
const CLIENT_ID = process.env.XJDAO_CLIENT_ID || "mock-client";
const CLIENT_SECRET = process.env.XJDAO_CLIENT_SECRET || "mock-secret";
const REDIRECT = process.env.XJDAO_REDIRECT_URI || "http://127.0.0.1:3000/api/auth/xjdao/callback";
const SCOPES = process.env.XJDAO_SCOPES || "identity profile posts:write";

export const POSTS_SCOPE = "posts:write";

export function mode(): "mock" | "real" {
  return process.env.XJDAO_MODE === "real" ? "real" : "mock";
}

export function envScopes(): string {
  return SCOPES;
}

export function newPkce() {
  const verifier = b64url(crypto.randomBytes(32));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  const state = b64url(crypto.randomBytes(16));
  return { verifier, challenge, state };
}

export function authorizeUrl(state: string, challenge: string, scopes: string = SCOPES): string {
  const u = new URL(FRONT + "/oauth/authorize");
  u.searchParams.set("client_id", CLIENT_ID);
  u.searchParams.set("redirect_uri", REDIRECT);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", scopes);
  u.searchParams.set("state", state);
  u.searchParams.set("code_challenge_method", "S256");
  u.searchParams.set("code_challenge", challenge);
  return u.toString();
}

export type TokenResult = { access_token: string; token_type: string; expires_in: number; scope: string };

export async function exchangeCode(code: string, verifier: string): Promise<TokenResult> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    code,
    redirect_uri: REDIRECT,
    code_verifier: verifier,
  });
  const r = await fetch(API + "/api/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!r.ok) throw new Error("token exchange failed: " + r.status + " " + (await r.text()).slice(0, 200));
  return (await r.json()) as TokenResult;
}

export async function userinfo(accessToken: string): Promise<{ sub: string; handle: string }> {
  const r = await fetch(API + "/api/oauth/userinfo", {
    headers: { authorization: "Bearer " + accessToken },
    cache: "no-store",
  });
  if (!r.ok) throw new Error("userinfo failed: " + r.status);
  return (await r.json()) as { sub: string; handle: string };
}

export function jxdaoConfig() {
  return { front: FRONT, api: API, clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, redirect: REDIRECT, scopes: SCOPES };
}
