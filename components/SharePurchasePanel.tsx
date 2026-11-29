"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AGREEMENT_VERSION } from "@/lib/legal-content";
import { addToCart, clearCart } from "@/lib/cart";

export default function SharePurchasePanel({
  shareId,
  shareName,
  priceCents,
  periodLabel,
}: {
  shareId: string;
  shareName: string;
  priceCents: number;
  periodLabel: string;
}) {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="eco-card overflow-hidden">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#2F7D4F] to-[#6f9a5f] px-4 py-5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 85% 15%, rgba(255,255,255,0.6) 0, rgba(255,255,255,0) 45%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 20px)" }}
        />
        <div className="relative">
          <div className="text-[11px] text-white/70">份额价格</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-[15px]">¥</span>
            <span className="text-[36px] font-semibold leading-none">{(priceCents / 100).toFixed(0)}</span>
          </div>
          <div className="mt-1.5 text-xs text-white/85">{periodLabel}</div>
        </div>
      </div>

      <div className="p-4">
        <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[#f0ece2] bg-[#FBF8F2] px-3 py-2.5 text-xs leading-5 text-[#5F6672]">
          <input type="checkbox" className="mt-1 h-3.5 w-3.5 accent-[#2F7D4F]" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>
            我已阅读并同意
            <Link href="/legal/trade" className="mx-0.5 text-[#2F7D4F] hover:underline">《交易规则》</Link>
            中的份额规则与
            <Link href="/legal/terms" className="mx-0.5 text-[#2F7D4F] hover:underline">《用户协议》</Link>
            ，已知悉未配送期数按比例退款、已发生成本需扣除。
          </span>
        </label>

        <button
          type="button"
          disabled={!agreed}
          onClick={() => {
            clearCart();
            addToCart(shareId, 1);
            try {
              window.localStorage.setItem("eco_share_agreement_v1", AGREEMENT_VERSION);
            } catch {
              /* ignore */
            }
            router.push("/checkout");
          }}
          className={
            "mt-3 w-full rounded-xl py-2.5 text-sm font-semibold transition " +
            (agreed
              ? "bg-[#2F7D4F] text-white shadow-[0_8px_20px_rgba(47,125,79,0.25)] hover:bg-[#266742]"
              : "cursor-not-allowed bg-[#E4EBE5] text-[#93A79A]")
          }
          title={!agreed ? "请先勾选份额电子协议" : undefined}
        >
          {agreed ? "确认，去结算" : "请先勾选份额协议"}
        </button>
        <div className="mt-2 text-center text-[11px] text-[#9a938a]">购买份额需先经乡建DAO 登录；本演示不产生真实资金往来。</div>
        <Link href="/csa" className="mt-2 block text-center text-xs text-[#8C6A48] hover:underline">返回份额农园列表</Link>
        <div className="mt-3 rounded-lg bg-[#FBF8F2] px-2.5 py-1.5 text-[10px] text-[#9a938a]">协议版本 {AGREEMENT_VERSION} · 下单时写入订单，可核对</div>
      </div>
    </div>
  );
}
