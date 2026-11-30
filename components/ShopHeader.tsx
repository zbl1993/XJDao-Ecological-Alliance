"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandMark from "@/components/BrandMark";
import ShareFarmCard from "@/components/ShareFarmCard";

type Me = { handle: string; sub: string; scopes: string[] } | null;

export type ShopHeaderFarm = {
  id: string;
  name: string;
  market: "eco" | "rural";
  cert: string;
  creditRating: "A" | "B" | "C" | "D";
  acceptsRice: boolean;
  hue: number;
  city: string;
  district: string;
  slogan: string;
  rating: number;
};

/** P4 店铺页头（规划 §6.4 ①）：Logo / 店铺名 / 市场角标 / 去其他份额农园 / 店内搜索 / 分享Ta的农场 / 我的CSA份额 */
export default function ShopHeader({ farm, initialQuery = "" }: { farm: ShopHeaderFarm; initialQuery?: string }) {
  const [me, setMe] = useState<Me>(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setMe(j?.data ?? null))
      .catch(() => setMe(null));
  }, []);

  return (
    <header className="border-b border-[#ece6da] bg-white">
      <div className="mx-auto grid max-w-[1600px] grid-cols-[auto_1fr_auto] items-center gap-4 px-6 py-2.5 lg:py-3">
        {/* Logo：点击返回联盟主页（J6 / G1） */}
        <Link href="/" className="flex flex-col items-center" aria-label="生态联盟 · 返回联盟主页" title="返回联盟主页">
          <BrandMark className="h-9 w-9 shrink-0 sm:h-11 sm:w-11 lg:h-[52px] lg:w-[52px]" />
          <span className="mt-1.5 whitespace-nowrap text-[9px] leading-none tracking-[0.04em] text-[#A8630F] lg:text-[10px]">
            守护边界，共同成长
          </span>
        </Link>

        <div className="flex min-w-0 flex-col items-center">
          <div className="flex min-w-0 flex-wrap items-center justify-center gap-2">
            <h1 className="max-w-full truncate text-[22px] font-semibold leading-none text-[#23272E] sm:text-[26px] lg:text-[30px]" title={farm.name}>
              {farm.name}
            </h1>
            <span
              className={
                "shrink-0 rounded-full px-2 py-0.5 text-[11px] " +
                (farm.market === "eco" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#F7EFE3] text-[#8C6A48]")
              }
              title="市场由农场所持认证决定，店铺页不提供市场切换"
            >
              {farm.market === "eco" ? "生态市场" : "农家市场 · 未认证"}
            </span>
            {farm.acceptsRice ? (
              <span className="shrink-0 rounded-full bg-[#2F7D4F] px-2 py-0.5 text-[11px] text-white" title="本店支持稻米收款，可用稻米支付">
                稻米
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] text-[#767C85]">
            <span>{farm.cert}</span>
            <span>信用 {farm.creditRating}</span>
            <span>★ {farm.rating.toFixed(1)}</span>
            <span>{farm.city}·{farm.district}</span>
          </div>
        </div>

        <nav className="flex items-center gap-3 justify-self-end whitespace-nowrap text-sm">
          <ShareFarmCard farmName={farm.name} city={farm.city} slogan={farm.slogan} hue={farm.hue} cert={farm.cert} tone="light" />
          <Link href="/csa" className="hidden text-[#5F6672] transition hover:text-[#2F7D4F] xl:inline" title="去其他份额农园（J5）">
            去其他份额农园
          </Link>
          <div className="group relative hidden md:block">
            <button type="button" className="flex items-center gap-1 text-[#5F6672] transition hover:text-[#2F7D4F]" aria-haspopup="menu">
              <span>我的CSA份额</span>
              <span className="text-[10px] transition group-hover:rotate-180">▾</span>
            </button>
            <div className="invisible absolute right-0 top-full z-50 mt-2 w-44 translate-y-1 rounded-xl border border-[#ece6da] bg-white p-1.5 opacity-0 shadow-[0_12px_30px_rgba(35,39,46,0.12)] transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              {[
                { href: "/me/shares", label: "我的 CSA 份额" },
                { href: "/csa", label: "全部份额农园" },
                { href: "/me", label: "我的订单" },
              ].map((item) => (
                <Link key={item.label} href={item.href} className="block rounded-lg px-3 py-2 text-xs text-[#5F6672] transition hover:bg-[#F3F8F4] hover:text-[#2F7D4F]">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/messages" className="hidden text-[#5F6672] hover:text-[#2F7D4F] sm:inline" title="消息（站内信）">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.7 21a2 2 0 0 1-3.4 0" />
            </svg>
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
            <a href={"/api/auth/start?next=" + encodeURIComponent(pathname || "/me")} className="eco-btn eco-btn-primary">
              乡建DAO 登录
            </a>
          )}
        </nav>
      </div>

      {/* 第二行：面包屑（返回联盟主页）+ 店内搜索 */}
      <div className="border-t border-[#f5f0e6] bg-[#FDFBF6]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 px-6 py-2">
          <nav aria-label="面包屑" className="flex items-center gap-2 text-[11.5px] text-[#767C85]">
            <Link href="/" className="hover:text-[#2F7D4F]">生态联盟</Link>
            <span aria-hidden="true">/</span>
            <Link href="/csa" className="hover:text-[#2F7D4F]">CSA 份额农园</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#23272E]">{farm.name}</span>
          </nav>
          <form action={"/shop/" + farm.id} className="relative ml-auto w-full max-w-[520px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#767C85]">🔍</span>
            <input
              key={initialQuery}
              name="q"
              defaultValue={initialQuery}
              placeholder="Search here..."
              className="eco-input w-full !pl-10 !pr-[86px]"
              aria-label="店内搜索（只搜本店商品）"
            />
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded bg-[#EAF3EE] px-2 py-0.5 text-[10px] text-[#2F7D4F]">
              店内搜索
            </span>
          </form>
          <Link href="/" className="rounded-full border border-[#e5dfd2] bg-white px-2.5 py-1 text-[11px] text-[#5F6672] transition hover:border-[#2F7D4F]/40 hover:text-[#2F7D4F]">
            ← 返回联盟主页
          </Link>
        </div>
      </div>
    </header>
  );
}
