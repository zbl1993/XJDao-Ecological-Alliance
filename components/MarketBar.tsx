"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function MarketBar() {
  const pathname = usePathname();
  const [market, setMarket] = useState<"eco" | "rural" | null>(null);
  const [switched, setSwitched] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const fromUrl = sp.get("market");
    const cookieMatch = document.cookie.match(/(?:^|; )market=([^;]+)/);
    const fromCookie = cookieMatch ? cookieMatch[1] : null;
    setMarket(fromUrl === "rural" || fromUrl === "eco" ? fromUrl : fromCookie === "rural" ? "rural" : "eco");
    setSwitched(sp.get("switched") === "1");
  }, [pathname]);

  if (!market) return null;
  // P4 店铺页不显示市场切换（市场由农场所属市场决定，规划 §6.4）
  if (pathname?.startsWith("/shop/")) return null;
  const eco = market === "eco";

  return (
    <div className="home-marketbar" data-market={market}>
      <div className="home-marketbar-inner">
        <span className="home-market-chip">{eco ? "当前市场：生态产品" : "当前市场：农家产品"}</span>
        {switched ? <span className="home-market-switched">已切换市场</span> : null}
        <span className="home-market-note">
          {eco
            ? "入驻农场均持有效联盟参与式认证（联盟内规，非国家认证），认证规则见《社区与商户规范》"
            : "未经认证的持照农家自产商品；CSA 份额与生态认证不适用于本市场"}
        </span>
        <Link href="/legal/rules" className="home-market-more">
          了解认证规则
          <svg className="home-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
