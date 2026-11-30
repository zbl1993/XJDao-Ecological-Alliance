"use client";

import Link from "next/link";
import { useState } from "react";
import ProductArt from "@/components/ProductArt";
import Toast from "@/components/Toast";
import { addToCart, yuan } from "@/lib/cart";
import { LIMITED_MESSAGE } from "@/seed/quota";
import type { ProductData } from "@/components/types";

/** P3 商品卡（规划 §6.3 卡片结构）：1:1 主图 + 名称 / 价格 / 好评率（评价数）/ 所属农场 */
export default function ProductCard({ product }: { product: ProductData }) {
  const [toast, setToast] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const supported = Boolean(product.allianceSupported);
  const limited = product.quotaState === "LIMITED";
  const nearLimit = product.quotaState === "NEAR_LIMIT";
  const reviewCount = product.reviewCount ?? Math.max(3, Math.round(product.sales * 0.05));
  const farmHref = "/shop/" + product.farmId;

  function onAdd() {
    if (limited) {
      setToast(LIMITED_MESSAGE);
      return;
    }
    addToCart(product.id, 1);
    setToast("已加入购物车：" + product.title + (nearLimit ? "（仅剩少量）" : ""));
  }

  return (
    <article
      className={
        "eco-card group relative flex flex-col overflow-hidden transition duration-200 " +
        (limited ? "opacity-60 grayscale" : "hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(47,125,79,0.14)]")
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={limited ? LIMITED_MESSAGE : undefined}
    >
      <Link href={farmHref} className="relative block aspect-square w-full overflow-hidden" aria-label={"进入 " + product.farmName + " 的店铺"}>
        <ProductArt id={product.id} name={product.title} cat3={product.cat3} fill />
        {product.farmAcceptsRice ? (
          <span className="absolute left-2 top-2 rounded-full bg-[#2F7D4F]/95 px-2 py-0.5 text-[10px] text-white shadow-sm" title="该农场已开通稻米收款">
            稻米
          </span>
        ) : null}
        {supported ? (
          <span className="absolute right-2 top-2 rounded-full bg-[#E08A2E] px-2 py-0.5 text-[10px] text-white shadow-sm" title="联盟扶持商品（仅角标，不影响排序）">
            联盟扶持
          </span>
        ) : nearLimit ? (
          <span className="absolute right-2 top-2 rounded-full bg-[#E08A2E] px-2 py-0.5 text-[10px] text-white shadow-sm">仅剩少量</span>
        ) : null}
        {limited ? (
          <span className="absolute inset-x-0 bottom-0 bg-[#5F6672]/90 py-1 text-center text-[11px] text-white">已达约定销售量</span>
        ) : null}
        {limited && hovered ? (
          <span role="tooltip" className="pointer-events-none absolute inset-x-2 bottom-7 z-20 rounded-lg bg-[#23272E]/95 px-2.5 py-1.5 text-center text-[11px] leading-5 text-white shadow-lg">
            {LIMITED_MESSAGE}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="line-clamp-1 text-[15px] font-semibold text-[#23272E] transition group-hover:text-[#2F7D4F]" title={product.title}>
          {product.title}
        </h3>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-[20px] font-semibold leading-none text-[#2F7D4F]">
            <span className="text-[13px]">¥</span>
            {yuan(product.priceCents)}
          </span>
          <span className="text-xs text-[#7a746a]">/{product.unit}</span>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <span className="text-[#E08A2E]">★</span>
          <span className="font-medium text-[#5F6672]">{product.rating.toFixed(1)}</span>
          <span className="text-[#7a746a]">好评</span>
          <span className="text-[#b7b0a4]">（{reviewCount} 条评价）</span>
        </div>
        <Link href={farmHref} className="flex items-center gap-1 text-[11px] text-[#8C6A48] hover:text-[#2F7D4F] hover:underline" title="进入农场店铺">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8C6A48]" />
          <span className="truncate">{product.farmName} · {product.farmCity}</span>
          <span aria-hidden="true">›</span>
        </Link>
        <button
          type="button"
          aria-disabled={limited}
          title={limited ? LIMITED_MESSAGE : undefined}
          className={
            "mt-1 w-full rounded-md border py-1.5 text-xs transition " +
            (limited
              ? "cursor-not-allowed border-[#e5dfd2] bg-[#F5F2EA] text-[#7a746a]"
              : "border-[#2F7D4F]/35 bg-[#F3F8F4] text-[#2F7D4F] hover:border-[#2F7D4F] hover:bg-[#2F7D4F] hover:text-white")
          }
          onClick={onAdd}
        >
          {limited ? "已达约定销售量" : "加入购物车"}
        </button>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </article>
  );
}
