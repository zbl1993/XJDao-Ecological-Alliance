"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandMark from "@/components/BrandMark";


type Me = { handle: string; sub: string; scopes: string[] } | null;

export default function AppHeader() {
  const [me, setMe] = useState<Me>(null);
  const [market, setMarket] = useState<"eco" | "rural">("eco");
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setMe(j?.data ?? null))
      .catch(() => setMe(null));
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const fromUrl = sp.get("market");
    const cookieMatch = document.cookie.match(/(?:^|; )market=([^;]+)/);
    const fromCookie = cookieMatch ? cookieMatch[1] : null;
    setMarket(fromUrl === "rural" || fromUrl === "eco" ? fromUrl : fromCookie === "rural" ? "rural" : "eco");
  }, [pathname]);

  function switchMarket(next: "eco" | "rural") {
    if (next === market) return;
    const label = next === "eco" ? "生态市场（持有效认证的农场）" : "农家市场（未经认证的持照农家）";
    if (!window.confirm("切换到" + label + "？\n\n切换会改变商品与农场的检索边界，目录、搜索与 CSA 入口同步变化。")) return;
    const url = new URL(window.location.href);
    url.searchParams.set("market", next);
    url.searchParams.set("switched", "1");
    window.location.href = url.toString();
  }

  return (
    <header className="border-b border-[#ece6da] bg-white">
      <div className="mx-auto grid max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-2.5 lg:py-3">
        {/* 商标：图标在上、标语在下，不含站名 */}
        <Link
          href="/"
          className="col-start-1 flex flex-col items-center justify-self-start"
          aria-label="生态联盟 · 守护边界，共同成长"
          title="生态联盟 · 守护边界，共同成长"
        >
          <BrandMark className="h-9 w-9 shrink-0 sm:h-11 sm:w-11 lg:h-[52px] lg:w-[52px]" />
          <span className="mt-1.5 whitespace-nowrap text-[9px] leading-none tracking-[0.1em] text-[#A8630F] sm:text-[10px] sm:tracking-[0.14em] lg:mt-2 lg:text-[12.5px] lg:tracking-[0.2em]">
            守护边界，共同成长
          </span>
        </Link>

        {/* 网站名：顶部居中 */}
        <Link
          href="/"
          className="col-start-2 justify-self-center whitespace-nowrap text-[18px] font-semibold leading-none text-[#23272E] sm:text-[24px] md:text-[26px] lg:text-[30px]"
        >
          生态联盟
        </Link>

        <nav className="col-start-3 flex items-center gap-4 justify-self-end whitespace-nowrap text-sm">
          <div className="group relative hidden md:block">
            <button type="button" className="flex items-center gap-1 text-[#5F6672] transition hover:text-[#2F7D4F]" aria-haspopup="menu">
              <span>我的CSA份额</span>
              <span className="text-[10px] transition group-hover:rotate-180">▾</span>
            </button>
            <div className="invisible absolute right-0 top-full z-50 mt-2 w-44 translate-y-1 rounded-xl border border-[#ece6da] bg-white p-1.5 opacity-0 shadow-[0_12px_30px_rgba(35,39,46,0.12)] transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              {[
                { href: "/me/shares", label: "我的 CSA 份额" },
                { href: "/me/cert", label: "我的农场资质" },
                { href: "/me", label: "我的订单" },
                { href: "/me", label: "身份与自检" },
              ].map((item) => (
                <Link key={item.label} href={item.href} className="block rounded-lg px-3 py-2 text-xs text-[#5F6672] transition hover:bg-[#F3F8F4] hover:text-[#2F7D4F]">
                  {item.label}
                </Link>
              ))}
              <div className="my-1 h-px bg-[#f5f0e6]" />
              <Link href="/admin/orders" className="block rounded-lg px-3 py-2 text-xs text-[#8C6A48] transition hover:bg-[#f7efe3]">
                运营工具（演示）
              </Link>
            </div>
          </div>
          <Link href="/messages" className="hidden items-center text-[#5F6672] hover:text-[#2F7D4F] sm:flex" title="消息（站内信）">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.7 21a2 2 0 0 1-3.4 0" />
            </svg>
          </Link>
          {me ? (
            <Link
              href="/me"
              className="flex items-center gap-2 whitespace-nowrap rounded-full border border-[#d8d2c6] px-3 py-1.5 text-[#23272E] hover:border-[#2F7D4F]"
              title={"sub: " + me.sub + " · 登录方式：乡建DAO"}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF3EE] text-xs text-[#2F7D4F]">
                {me.handle.slice(0, 1).toUpperCase()}
              </span>
              <span>{me.handle}</span>
            </Link>
          ) : (
            <a
              href={"/api/auth/start?next=" + encodeURIComponent(pathname || "/me")}
              className="eco-btn eco-btn-primary whitespace-nowrap"
            >
              乡建DAO 登录
            </a>
          )}
        </nav>
      </div>

      <div className="border-t border-[#f5f0e6] bg-[#FDFBF6]">
        <div className="mx-auto flex max-w-[1600px] items-center gap-6 px-6 py-2">
          <div className="hidden shrink-0 items-center gap-2 text-xs text-[#5F6672] xl:flex">
            <span className="rounded-full bg-[#EAF3EE] px-2 py-1 text-[#2F7D4F]">🛡 您可以相信这里所有产品的安全问题</span>
            <span className="rounded-full bg-[#f7efe3] px-2 py-1 text-[#8C6A48]">共同监督，助力小农（农家市场已开放）</span>
          </div>
          <form action="/search" className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#767C85]">🔍</span>
            <input type="hidden" name="market" value={market} />
            <input
              name="q"
              placeholder="搜索商品 / 店铺 / 目录…"
              className="eco-input w-full !pl-10"
              aria-label="全局搜索"
            />
          </form>
          <div className="flex items-center rounded-md border border-[#d8d2c6] bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => switchMarket("eco")}
              title="生态市场：持有效联盟参与式认证的农场"
              className={
                "rounded px-3 py-1.5 " + (market === "eco" ? "bg-[#2F7D4F] text-white" : "text-[#5F6672] hover:text-[#2F7D4F]")
              }
            >
              选择生态产品
            </button>
            <button
              type="button"
              onClick={() => switchMarket("rural")}
              title="农家市场：未经认证的持照农家自产商品"
              className={
                "rounded px-3 py-1.5 " + (market === "rural" ? "bg-[#8C6A48] text-white" : "text-[#5F6672] hover:text-[#8C6A48]")
              }
            >
              选择农家产品
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
