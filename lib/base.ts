import type { NextRequest } from "next/server";

/**
 * 回跳 base URL：优先用请求自身的 Host，保证 cookie 同源
 * （浏览器可能用 127.0.0.1 或 localhost 打开站点，跨 host 会丢 cookie）。
 */
export function requestBase(req: NextRequest): string {
  const host = req.headers.get("host");
  if (host) {
    const proto = req.headers.get("x-forwarded-proto") || "http";
    return proto + "://" + host;
  }
  return appBase();
}

/** 回环地址判定 */
export function isLoopbackUrl(u: string): boolean {
  try {
    const h = new URL(u).hostname;
    return h === "127.0.0.1" || h === "localhost" || h === "::1" || h === "[::1]";
  } catch {
    return false;
  }
}

/**
 * 部署平台自动注入的公网 origin（部署时不需要手填 mock 地址）：
 *   1. APP_BASE_URL 且是公网 https（手工指定，优先级最高）
 *   2. Render: RENDER_EXTERNAL_URL
 *   3. Railway: RAILWAY_PUBLIC_DOMAIN
 *   4. Fly: FLY_APP_NAME → https://<app>.fly.dev
 * 本地开发没有这些变量时返回空串，调用方回退到 127.0.0.1:3000。
 */
export function platformBase(): string {
  const clean = (s: string) => s.trim().replace(/\/+$/, "");
  const explicit = clean(process.env.APP_BASE_URL || "");
  if (explicit.startsWith("https://") && !isLoopbackUrl(explicit)) return explicit;
  // Netlify 自动注入 URL / DEPLOY_PRIME_URL（https）
  const netlifyUrl = clean(process.env.URL || process.env.DEPLOY_PRIME_URL || "");
  if (netlifyUrl.startsWith("https://")) return netlifyUrl;
  const render = clean(process.env.RENDER_EXTERNAL_URL || "");
  if (render) return render;
  const railway = clean(process.env.RAILWAY_PUBLIC_DOMAIN || "");
  if (railway) return railway.startsWith("http") ? railway : "https://" + railway;
  const fly = clean(process.env.FLY_APP_NAME || "");
  if (fly) return "https://" + fly + ".fly.dev";
  return "";
}

/** 服务端主动拼外链时使用（如 mock feed 链接） */
export function appBase(): string {
  return platformBase() || (process.env.APP_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
}
