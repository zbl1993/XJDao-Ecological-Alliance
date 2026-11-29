"use client";

import Link from "next/link";
import { useState } from "react";
import ProductArt from "@/components/ProductArt";
import Toast from "@/components/Toast";
import { addToCart, yuan } from "@/lib/cart";
import { LIMITED_MESSAGE } from "@/seed/quota";
import type { ProductData } from "@/components/types";

export default function ProductCard({ product }: { product: ProductData }) {
  const [toast, setToast] = useState<string | null>(null);
  const supported = product.sales % 3 === 0;
  const limited = product.quotaState === "LIMITED";
  const nearLimit = product.quotaState === "NEAR_LIMIT";

  return (
    <div
      className={
        "eco-card group relative flex flex-col overflow-hidden transition duration-200 " +
        (limited ? "opacity-60 grayscale" : "hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(47,125,79,0.14)]")
      }
      title={limited ? LIMITED_MESSAGE : undefined}
    >
      <Link href={"/shop/" + product.farmId} className="relative block">
        <ProductArt id={product.id} name={product.title} cat3={product.cat3} fullWidth size={150} />
        {product.farmAcceptsRice ? (
          <span className="absolute left-2 top-2 rounded-full bg-[#2F7D4F]/95 px-2 py-0.5 text-[10px] text-white shadow-sm" title="该农场已开通稻米收款">
            稻米
          </span>
        ) : null}
        {supported ? (
          <span className="absolute right-2 top-2 rounded-full bg-[#E08A2E] px-2 py-0.5 text-[10px] text-white shadow-sm">联盟扶持</span>
        ) : nearLimit ? (
          <span className="absolute right-2 top-2 rounded-full bg-[#E08A2E] px-2 py-0.5 text-[10px] text-white shadow-sm">仅剩少量</span>
        ) : null}
        {limited ? (
          <span className="absolute inset-x-0 bottom-0 bg-[#767C85]/90 py-1 text-center text-[11px] text-white">已达约定销售量</span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <Link href={"/shop/" + product.farmId} className="line-clamp-1 text-[15px] font-semibold text-[#23272E] transition group-hover:text-[#2F7D4F]">
          {product.title}
        </Link>
        <div className="flex items-center gap-1 text-xs text-[#767C85]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8C6A48]" />
          <span className="truncate">{product.farmName} · {product.farmCity}</span>
        </div>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-[20px] font-semibold leading-none text-[#2F7D4F]">
            <span className="text-[13px]">¥</span>
            {yuan(product.priceCents)}
          </span>
          <span className="text-xs text-[#9a938a]">/{product.unit}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1">
            <span className="text-[#E08A2E]">★</span>
            <span className="font-medium text-[#5F6672]">{product.rating.toFixed(1)}</span>
            <span className="text-[#9a938a]">好评</span>
          </span>
          <span className="text-[#9a938a]">已售 {product.sales}</span>
        </div>
        <button
          type="button"
          disabled={limited}
          title={limited ? LIMITED_MESSAGE : undefined}
          className={
            "mt-1 w-full rounded-md border py-1.5 text-xs transition " +
            (limited
              ? "cursor-not-allowed border-[#e5dfd2] bg-[#F5F2EA] text-[#9a938a]"
              : "border-[#2F7D4F]/35 bg-[#F3F8F4] text-[#2F7D4F] hover:border-[#2F7D4F] hover:bg-[#2F7D4F] hover:text-white")
          }
          onClick={() => {
            if (limited) {
              setToast(LIMITED_MESSAGE);
              return;
            }
            addToCart(product.id, 1);
            setToast("已加入购物车：" + product.title + (nearLimit ? "（仅剩少量）" : ""));
          }}
        >
          {limited ? "已达约定销售量" : "加入购物车"}
        </button>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
