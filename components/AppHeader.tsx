"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cartCount, onCartChanged } from "@/lib/cart";

type Me = { handle: string; sub: string; scopes: string[] } | null;

export default function AppHeader() {
  const [me, setMe] = useState<Me>(null);
  const [count, setCount] = useState(0);
  const [market, setMarket] = useState<"eco" | "rural">("eco");
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setMe(j?.data ?? null))
      .catch(() => setMe(null));
    setCount(cartCount());
    const off = onCartChanged(() => setCount(cartCount()));
    return off;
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
      <div className="mx-auto flex max-w-[1600px] items-center gap-6 px-6 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2F7D4F] text-lg font-semibold text-white">
            盟
          </span>
          <span className="text-[30px] font-semibold leading-none text-[#23272E]">生态联盟</span>
        </Link>

        <div className="hidden flex-1 items-center gap-2 text-xs text-[#5F6672] lg:flex">
          <span className="rounded-full bg-[#EAF3EE] px-2 py-1 text-[#2F7D4F]">🛡 您可以相信这里所有产品的安全问题</span>
          <span className="rounded-full bg-[#f7efe3] px-2 py-1 text-[#8C6A48]">共同监督，助力小农（农家市场已开放）</span>
        </div>

        <nav className="ml-auto flex items-center gap-4 text-sm">
          <Link href="/me/shares" className="flex items-center gap-1 text-[#5F6672] hover:text-[#2F7D4F]">
            <span>我的CSA份额</span>
            <span className="text-[10px]">▾</span>
          </Link>
          <Link href="/cart" className="flex items-center gap-1 text-[#5F6672] hover:text-[#2F7D4F]">
            <span>🛒 购物车</span>
            {count > 0 ? (
              <span className="rounded-full bg-[#E08A2E] px-1.5 text-[11px] leading-4 text-white">{count}</span>
            ) : null}
          </Link>
          {me ? (
            <Link
              href="/me"
              className="flex items-center gap-2 rounded-full border border-[#d8d2c6] px-3 py-1.5 text-[#23272E] hover:border-[#2F7D4F]"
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
              className="eco-btn eco-btn-primary"
            >
              乡建DAO 登录
            </a>
          )}
        </nav>
      </div>

      <div className="border-t border-[#f5f0e6] bg-[#FDFBF6]">
        <div className="mx-auto flex max-w-[1600px] items-center gap-6 px-6 py-2">
          <span className="w-[220px] text-sm tracking-wide text-[#8C6A48]">守护边界，共同成长</span>
          <form action="/search" className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#767C85]">🔍</span>
            <input type="hidden" name="market" value={market} />
            <input
              name="q"
              placeholder="Search here..."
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
