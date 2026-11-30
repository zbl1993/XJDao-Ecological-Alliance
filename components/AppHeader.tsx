"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandMark from "@/components/BrandMark";

type Me = { handle: string; sub: string; scopes: string[] } | null;
type Market = "eco" | "rural";

/** 生态/农家市场拨钮：滑块在左右两半之间滑动，颜色随市场变化 */
function MarketToggle({
  market,
  onSwitch,
  hintSide = "right",
}: {
  market: Market;
  onSwitch: (next: Market) => void;
  hintSide?: "right" | "below";
}) {
  const [hint, setHint] = useState<Market | null>(null);

  return (
    <div
      role="group"
      aria-label="全域展示的市场：生态产品或农家产品"
      data-market={market}
      onMouseLeave={() => setHint(null)}
      onBlur={() => setHint(null)}
      className="home-market-switch"
    >
      {hint ? (
        <span
          role="tooltip"
          className="home-market-tip"
          style={
            hintSide === "below"
              ? { left: "50%", top: "calc(100% + 8px)", transform: "translateX(-50%)" }
              : { left: "calc(100% + 12px)", top: "50%", transform: "translateY(-50%)" }
          }
        >
          <strong style={{ color: hint === "eco" ? "#2f7d4f" : "#8c6a48" }}>
            {hint === "eco" ? "生态市场" : "农家市场"}
          </strong>
          {hint === "eco"
            ? "持有效联盟参与式认证的农场。切换后目录、搜索与 CSA 入口同步变化。"
            : "未经认证的持照农家自产商品。切换后目录与搜索范围同步变化。"}
        </span>
      ) : null}

      <span aria-hidden="true" className="home-market-thumb" />
      <button
        type="button"
        onClick={() => onSwitch("eco")}
        onMouseEnter={() => setHint("eco")}
        onFocus={() => setHint("eco")}
        aria-pressed={market === "eco"}
        aria-label="切换到生态市场：持有效认证的农场，切换后目录、搜索与 CSA 入口同步变化"
      >
        生态产品
      </button>
      <button
        type="button"
        onClick={() => onSwitch("rural")}
        onMouseEnter={() => setHint("rural")}
        onFocus={() => setHint("rural")}
        aria-pressed={market === "rural"}
        aria-label="切换到农家市场：未经认证的持照农家，切换后目录与搜索范围同步变化"
      >
        农家产品
      </button>
    </div>
  );
}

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

  function switchMarket(next: Market) {
    if (next === market) return;
    const url = new URL(window.location.href);
    url.searchParams.set("market", next);
    url.searchParams.set("switched", "1");
    window.location.href = url.toString();
  }

  // P4 店铺页使用自己的店铺页头（店名/市场角标/店内搜索/分享），不显示联盟页头与市场切换
  if (pathname?.startsWith("/shop/")) return null;

  return (
    <header className="home-header">
      <div className="home-header-main">
        {/* 商标：图标在上、标语在下 */}
        <div className="home-brand">
          <Link href="/" aria-label="生态联盟 · 守护边界，共同成长" title="生态联盟 · 守护边界，共同成长">
            <BrandMark className="home-brand-mark" />
          </Link>
          <span className="home-brand-motto">守护边界，共同成长</span>
        </div>

        {/* 站名 + 市场拨钮 + 认证标语 */}
        <div className="home-brand-center">
          <Link href="/" className="home-site-name">
            生态联盟
          </Link>
          <MarketToggle market={market} onSwitch={switchMarket} hintSide="below" />
          <span className="home-trust-chip">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 5 5.8v5.6c0 4.3 2.9 7.6 7 9.6 4.1-2 7-5.3 7-9.6V5.8L12 3Z" />
              <path d="m8.8 11.8 2.2 2.2 4.2-4.4" strokeLinecap="round" />
            </svg>
            {market === "eco" ? "您可以相信这里所有产品的安全问题" : "共同监督，助力小农"}
          </span>
        </div>

        <nav className="home-nav" aria-label="账户与站内导航">
          <div className="home-nav-drop">
            <button type="button" className="home-nav-link" aria-haspopup="menu">
              <span>我的CSA份额</span>
              <svg className="home-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div className="home-nav-menu" role="menu">
              {[
                { href: "/me/shares", label: "我的 CSA 份额" },
                { href: "/me/cert", label: "我的农场资质" },
                { href: "/me", label: "我的订单" },
                { href: "/me", label: "身份与自检" },
              ].map((item) => (
                <Link key={item.label} href={item.href} role="menuitem">
                  {item.label}
                </Link>
              ))}
              <div className="home-nav-sep" role="separator" />
              <Link href="/admin/orders" className="home-nav-ops" role="menuitem">
                运营工具（演示）
              </Link>
            </div>
          </div>

          <Link href="/messages" className="home-icon-btn" title="消息（站内信）" aria-label="消息">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.7 21a2 2 0 0 1-3.4 0" />
            </svg>
          </Link>

          {me ? (
            <Link
              href="/me"
              className="flex items-center gap-2 whitespace-nowrap rounded-full border border-eco-line px-3 py-1.5 text-eco-ink hover:border-eco-green"
              title={"sub: " + me.sub + " · 登录方式：乡建DAO"}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-eco-greenLight text-xs text-eco-green">
                {me.handle.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-[13px]">{me.handle}</span>
            </Link>
          ) : (
            <a href={"/api/auth/start?next=" + encodeURIComponent(pathname || "/me")} className="home-login-btn">
              乡建DAO 登录
            </a>
          )}
        </nav>
      </div>

      <div className="home-search-row">
        <div className="home-search-wrap">
          <form action="/search" className="home-search" role="search">
            <svg className="home-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.6" />
              <path d="m16 16 4.2 4.2" />
            </svg>
            <input type="hidden" name="market" value={market} />
            <input name="q" placeholder="搜索商品 / 店铺…" aria-label="全局搜索" />
            <button type="submit" className="home-search-btn">
              搜索
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
