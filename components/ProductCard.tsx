"use client";

import Link from "next/link";
import { useState } from "react";
import ProductArt from "@/components/ProductArt";
import Toast from "@/components/Toast";
import { addToCart, yuan } from "@/lib/cart";
import type { ProductData } from "@/components/types";

export default function ProductCard({ product }: { product: ProductData }) {
  const [toast, setToast] = useState<string | null>(null);
  const supported = product.sales % 3 === 0;

  return (
    <div className="eco-card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={"/shop/" + product.farmId} className="relative block">
        <ProductArt id={product.id} name={product.title} fullWidth size={140} />
        {supported ? (
          <span className="absolute right-2 top-2 rounded bg-[#E08A2E] px-1.5 py-0.5 text-[11px] text-white">联盟扶持</span>
        ) : null}
        {product.farmAcceptsRice ? (
          <span className="absolute left-2 top-2 rounded bg-[#2F7D4F] px-1.5 py-0.5 text-[11px] text-white" title="该农场已开通稻米收款">
            稻米
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={"/shop/" + product.farmId} className="line-clamp-1 text-sm font-medium text-[#23272E] hover:text-[#2F7D4F]">
          {product.title}
        </Link>
        <div className="text-xs text-[#5F6672]">{product.farmName} · {product.farmCity}</div>
        <div className="mt-auto flex items-baseline gap-1">
          <span className="text-base font-semibold text-[#2F7D4F]">¥{yuan(product.priceCents)}</span>
          <span className="text-xs text-[#767C85]">/{product.unit}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-[#767C85]">
          <span>好评率 {product.rating.toFixed(1)}</span>
          <span>已售 {product.sales}</span>
        </div>
        <button
          type="button"
          className="eco-btn eco-btn-ghost mt-1 w-full !py-1.5 text-xs"
          onClick={() => {
            addToCart(product.id, 1);
            setToast("已加入购物车：" + product.title);
          }}
        >
          加入购物车
        </button>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
