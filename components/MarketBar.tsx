"use client";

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
  const eco = market === "eco";

  function switchTo(next: "eco" | "rural") {
    const label = next === "eco" ? "生态市场" : "农家市场";
    if (!window.confirm("切换到" + label + "？切换会改变检索边界。")) return;
    const url = new URL(window.location.href);
    url.searchParams.set("market", next);
    url.searchParams.set("switched", "1");
    window.location.href = url.toString();
  }

  return (
    <div className={"border-b text-xs " + (eco ? "border-[#d9e8de] bg-[#F1F7F3] text-[#2F7D4F]" : "border-[#eadfc9] bg-[#FBF4E7] text-[#8C6A48]")}>
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2 px-6 py-1.5">
        <span className="rounded bg-white/70 px-2 py-0.5 font-medium">{eco ? "当前市场：生态产品" : "当前市场：农家产品"}</span>
        {switched ? (
          <span className="rounded bg-[#E08A2E] px-2 py-0.5 text-white">已切换市场</span>
        ) : null}
        <span>
          {eco
            ? "入驻农场均持有效联盟参与式认证（联盟内规，非国家认证），认证规则见《社区与商户规范》"
            : "未经认证的持照农家自产商品；CSA 份额与生态认证不适用于本市场"}
        </span>
        <button
          type="button"
          onClick={() => switchTo(eco ? "rural" : "eco")}
          className="ml-auto rounded border border-current px-2 py-0.5 text-[11px] hover:bg-white/50"
        >
          切换到{eco ? "农家市场" : "生态市场"}
        </button>
      </div>
    </div>
  );
}
