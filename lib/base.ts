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
  return (process.env.APP_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
}

/** 服务端主动拼外链时使用（如 mock feed 链接） */
export function appBase(): string {
  return (process.env.APP_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
}
