import { NextRequest, NextResponse } from "next/server";

const MARKET_COOKIE = "market";

/**
 * 1) 收银台确认：真实校验要求 checkout_url 的 pathname 以 /point-checkout/ 开头，
 *    POST 确认通过 middleware 重写到内部 API（验收脚本与页面表单共用）。
 * 2) 市场偏好：?market=eco|rural 时写入 cookie，后续页面记住上次选择。
 */
export function middleware(req: NextRequest) {
  if (req.method === "POST" && /^\/point-checkout\/[^/]+\/?$/.test(req.nextUrl.pathname)) {
    const token = req.nextUrl.pathname.split("/").filter(Boolean)[1];
    const url = req.nextUrl.clone();
    url.pathname = "/api/mock/point-checkout/" + encodeURIComponent(token);
    return NextResponse.rewrite(url);
  }

  const market = req.nextUrl.searchParams.get("market");
  const res = NextResponse.next();
  if (market === "eco" || market === "rural") {
    res.cookies.set({
      name: MARKET_COOKIE,
      value: market,
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
      sameSite: "lax",
    });
  }
  return res;
}

export const config = {
  matcher: ["/point-checkout/:path*", "/((?!api|_next|mock-xjdao|point-checkout|rice|favicon.ico|icon.svg).*)"],
};
