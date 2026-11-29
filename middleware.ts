import { NextRequest, NextResponse } from "next/server";

/**
 * 收银台确认接口：真实校验要求 checkout_url 的 pathname 以 /point-checkout/ 开头。
 * 页面 GET 由 app/point-checkout/[token]/page.tsx 渲染；POST 确认通过 middleware
 * 重写到内部 API，使 POST /point-checkout/<token>?confirm=1 与验收脚本的约定一致。
 */
export function middleware(req: NextRequest) {
  if (req.method === "POST" && /^\/point-checkout\/[^/]+\/?$/.test(req.nextUrl.pathname)) {
    const token = req.nextUrl.pathname.split("/").filter(Boolean)[1];
    const url = req.nextUrl.clone();
    url.pathname = "/api/mock/point-checkout/" + encodeURIComponent(token);
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/point-checkout/:path*"],
};
