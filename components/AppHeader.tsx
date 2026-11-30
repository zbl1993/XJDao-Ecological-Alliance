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
  className = "",
  hintSide = "right",
}: {
  market: Market;
  onSwitch: (next: Market) => void;
  className?: string;
  hintSide?: "right" | "below";
}) {
  const [hint, setHint] = useState<Market | null>(null);

  return (
    <div
      role="group"
      aria-label="全域展示的市场：生态产品或农家产品"
      onMouseLeave={() => setHint(null)}
      onBlur={() => setHint(null)}
      className={
        "relative grid w-[100px] grid-cols-2 rounded-full border border-[#d8d2c6] bg-[#F4F1EA] p-[2px] text-[10px] leading-none shadow-[inset_0_1px_2px_rgba(35,39,46,0.05)] " +
        className
      }
    >
      {hint ? (
        <span
          role="tooltip"
          className={
            "pointer-events-none absolute z-50 w-[240px] rounded-xl border border-[#e8e1d4] bg-white/95 px-3 py-2 text-left text-[11px] font-normal leading-[1.6] text-[#3C4149] shadow-[0_10px_26px_rgba(35,39,46,0.18)] backdrop-blur-md " +
            (hintSide === "below" ? "left-1/2 top-[calc(100%+8px)] -translate-x-1/2" : "left-full top-1/2 ml-3 -translate-y-1/2")
          }
        >
          <span className="mb-0.5 block font-semibold" style={{ color: hint === "eco" ? "#2F7D4F" : "#8C6A48" }}>
            {hint === "eco" ? "生态市场" : "农家市场"}
          </span>
          {hint === "eco"
            ? "持有效联盟参与式认证的农场。切换后目录、搜索与 CSA 入口同步变化。"
            : "未经认证的持照农家自产商品。切换后目录与搜索范围同步变化。"}
        </span>
      ) : null}

      <span
        aria-hidden="true"
        className={
          "absolute bottom-[2px] left-[2px] top-[2px] w-[calc(50%-2px)] rounded-full shadow-[0_1px_2px_rgba(35,39,46,0.16)] transition-[transform,background-color] duration-200 ease-out " +
          (market === "rural" ? "translate-x-full bg-[#8C6A48]" : "bg-[#2F7D4F]")
        }
      />
      <button
        type="button"
        onClick={() => onSwitch("eco")}
        onMouseEnter={() => setHint("eco")}
        onFocus={() => setHint("eco")}
        aria-pressed={market === "eco"}
        aria-label="切换到生态市场：持有效认证的农场，切换后目录、搜索与 CSA 入口同步变化"
        className={
          "group/eco relative z-10 rounded-full px-1 py-[3px] transition-colors " + (market === "eco" ? "text-white" : "text-[#5F6672] hover:text-[#2F7D4F]")
        }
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
        className={
          "group/rural relative z-10 rounded-full px-1 py-[3px] transition-colors " + (market === "rural" ? "text-white" : "text-[#5F6672] hover:text-[#8C6A48]")
        }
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
  const isHome = pathname === "/";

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
    <header className="border-b border-[#ece6da] bg-white">
      <div className="relative z-20 mx-auto grid max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-2.5 lg:py-3">
        {/* 商标：图标在上、标语在下，不含站名；首页与左侧一级目录卡居中对齐（同宽 288px） */}
        <div className={"col-start-1 flex justify-self-start " + (isHome ? "lg:w-[288px] lg:justify-center" : "")}>
          <Link
            href="/"
            className="flex flex-col items-center"
            aria-label="生态联盟 · 守护边界，共同成长"
            title="生态联盟 · 守护边界，共同成长"
          >
            <BrandMark className="h-9 w-9 shrink-0 sm:h-11 sm:w-11 lg:h-[52px] lg:w-[52px]" />
            <span className="mt-1.5 whitespace-nowrap text-[8.5px] leading-none tracking-[0.02em] text-[#A8630F] sm:text-[9px] sm:tracking-[0.03em] lg:mt-[7px] lg:text-[10px] lg:tracking-[0.05em]">
              守护边界，共同成长
            </span>
          </Link>
        </div>

        {/* 站名 + 市场拨钮 + 标语作为一组整体居中，与下方搜索框中心对齐；中屏以下拨钮落在站名下方 */}
        <div className="col-start-2 flex flex-col items-center justify-self-center xl:flex-row xl:gap-6">
          <Link
            href="/"
            className="whitespace-nowrap text-[18px] font-semibold leading-none text-[#23272E] sm:text-[24px] md:text-[26px] lg:text-[30px]"
          >
            生态联盟
          </Link>

          <MarketToggle market={market} onSwitch={switchMarket} className="mt-2 xl:hidden" hintSide="below" />

          {/* ≥1280：拨钮与站名同排；≥1536 再补上随市场变化的标语 */}
          <div className="hidden items-center gap-2 xl:flex">
            <MarketToggle market={market} onSwitch={switchMarket} />
            <span
              className={
                "hidden whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12px] font-medium transition-colors 2xl:inline " +
                (market === "eco" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#F7EFE3] text-[#8C6A48]")
              }
            >
              {market === "eco" ? "🛡 您可以相信这里所有产品的安全问题" : "共同监督，助力小农"}
            </span>
          </div>
        </div>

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
          <form action="/search" className="relative mx-auto w-full max-w-[720px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#767C85]">🔍</span>
            <input type="hidden" name="market" value={market} />
            <input
              name="q"
              placeholder="搜索商品 / 店铺…"
              className="eco-input w-full !pl-10"
              aria-label="全局搜索"
            />
          </form>
        </div>
      </div>
    </header>
  );
}