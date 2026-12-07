import crypto from "node:crypto";
import { b64url } from "@/lib/util";
import { platformBase } from "@/lib/base";

export const POSTS_SCOPE = "posts:write";

const MOCK_FRONT = "http://127.0.0.1:3000/mock-xjdao";
const MOCK_CLIENT_ID = "mock-client";
const MOCK_CLIENT_SECRET = "mock-secret";
const MOCK_REDIRECT = "http://127.0.0.1:3000/api/auth/xjdao/callback";
const MOCK_SCOPES = "identity profile posts:write";

export function mode(): "mock" | "real" {
  return process.env.XJDAO_MODE === "real" ? "real" : "mock";
}

function readEnv(name: string): string {
  return (process.env[name] || "").trim();
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export type XjdaoConfig = {
  mode: "mock" | "real";
  front: string;
  api: string;
  clientId: string;
  clientSecret: string;
  redirect: string;
  scopes: string;
};

/**
 * 配置体检：返回「真实模式下会导致 D1 失败」的问题清单（不含任何密钥，可安全进日志/健康检查）。
 * mock 模式下只提示与真实地址混用的情况。
 */
export function configIssues(): string[] {
  const real = mode() === "real";
  const issues: string[] = [];
  const front = readEnv("XJDAO_FRONTEND_ORIGIN");
  const api = readEnv("XJDAO_API_ORIGIN");
  const id = readEnv("XJDAO_CLIENT_ID");
  const secret = readEnv("XJDAO_CLIENT_SECRET");
  const redirect = readEnv("XJDAO_REDIRECT_URI");

  if (real) {
    if (!front) issues.push("缺少 XJDAO_FRONTEND_ORIGIN（真实模式应填 https://xjdao.net）");
    if (!api) issues.push("缺少 XJDAO_API_ORIGIN（真实模式应填 https://xjdao.net）");
    if (!id || /^mock/i.test(id)) issues.push("XJDAO_CLIENT_ID 未填或仍是 mock 值（xjdao/developer/oauth 登记后回填）");
    if (!secret || /^mock/i.test(secret)) issues.push("XJDAO_CLIENT_SECRET 未填或仍是 mock 值");
    if (!redirect) issues.push("缺少 XJDAO_REDIRECT_URI");
    else {
      let u: URL | null = null;
      try {
        u = new URL(redirect);
      } catch {
        issues.push("XJDAO_REDIRECT_URI 不是合法 URL：" + redirect);
      }
      if (u) {
        if (u.protocol !== "https:") issues.push("XJDAO_REDIRECT_URI 必须是 HTTPS（xjdao 不接受 http 回调）");
        if (u.hostname === "127.0.0.1" || u.hostname === "localhost") issues.push("XJDAO_REDIRECT_URI 是回环地址，xjdao 需要公网 HTTPS（用隧道或域名）");
        if (u.searchParams.toString()) issues.push("XJDAO_REDIRECT_URI 不能带查询参数");
        if (u.hash) issues.push("XJDAO_REDIRECT_URI 不能带片段");
      }
    }
  } else {
    if (front.includes("xjdao.net") || api.includes("xjdao.net")) {
      issues.push("mock 模式下地址仍指向 xjdao.net，mock 演示会失败（应以 /mock-xjdao 为准）");
    }
  }
  return issues;
}

/** 惰性解析配置：真实模式缺关键项时直接报错，避免静默退回 mock 凭证。 */
export function xjdaoConfig(): XjdaoConfig {
  const real = mode() === "real";
  const pick = (name: string, mockDefault: string): string => {
    const v = readEnv(name);
    if (v) return trimSlash(v);
    return real ? "" : mockDefault;
  };

  // 部署到公网（Render/Railway/Fly）且未手填地址时，用平台注入的 origin 推导 mock 地址，
  // 这样部署后无需再改 6 个环境变量；本地开发仍回退到 127.0.0.1:3000。
  const deployBase = real ? "" : platformBase();
  const mockFront = deployBase ? deployBase + "/mock-xjdao" : MOCK_FRONT;
  const mockRedirect = deployBase ? deployBase + "/api/auth/xjdao/callback" : MOCK_REDIRECT;

  const cfg: XjdaoConfig = {
    mode: real ? "real" : "mock",
    front: pick("XJDAO_FRONTEND_ORIGIN", mockFront),
    api: pick("XJDAO_API_ORIGIN", mockFront),
    clientId: pick("XJDAO_CLIENT_ID", MOCK_CLIENT_ID),
    clientSecret: pick("XJDAO_CLIENT_SECRET", MOCK_CLIENT_SECRET),
    redirect: pick("XJDAO_REDIRECT_URI", mockRedirect),
    scopes: readEnv("XJDAO_SCOPES") || MOCK_SCOPES,
  };

  if (real) {
    const missing = configIssues();
    if (missing.length) throw new Error("XJDAO_REAL_CONFIG_INVALID: " + missing.join("；"));
  }
  return cfg;
}

export function envScopes(): string {
  return xjdaoConfig().scopes;
}

export function newPkce() {
  const verifier = b64url(crypto.randomBytes(32));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  const state = b64url(crypto.randomBytes(16));
  return { verifier, challenge, state };
}

export function authorizeUrl(state: string, challenge: string, scopes: string = envScopes()): string {
  const cfg = xjdaoConfig();
  const u = new URL(cfg.front + "/oauth/authorize");
  u.searchParams.set("client_id", cfg.clientId);
  u.searchParams.set("redirect_uri", cfg.redirect);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", scopes);
  u.searchParams.set("state", state);
  u.searchParams.set("code_challenge_method", "S256");
  u.searchParams.set("code_challenge", challenge);
  return u.toString();
}

export type TokenResult = { access_token: string; token_type: string; expires_in: number; scope: string };

export async function exchangeCode(code: string, verifier: string): Promise<TokenResult> {
  const cfg = xjdaoConfig();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    code,
    redirect_uri: cfg.redirect,
    code_verifier: verifier,
  });
  const r = await fetch(cfg.api + "/api/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!r.ok) throw new Error("token exchange failed: " + r.status + " " + (await r.text()).slice(0, 200));
  return (await r.json()) as TokenResult;
}

export async function userinfo(accessToken: string): Promise<{ sub: string; handle: string }> {
  const cfg = xjdaoConfig();
  const r = await fetch(cfg.api + "/api/oauth/userinfo", {
    headers: { authorization: "Bearer " + accessToken },
    cache: "no-store",
  });
  if (!r.ok) throw new Error("userinfo failed: " + r.status);
  return (await r.json()) as { sub: string; handle: string };
}
