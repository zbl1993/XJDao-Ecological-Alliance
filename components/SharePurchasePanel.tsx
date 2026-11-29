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
    <div className="eco-card p-4">
      <div className="text-xs text-[#767C85]">份额价格</div>
      <div className="mt-1 text-[28px] font-semibold text-[#2F7D4F]">¥{(priceCents / 100).toFixed(0)}</div>
      <div className="mt-1 text-xs text-[#5F6672]">{periodLabel}</div>
      <div className="eco-divider my-3" />
      <label className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-[#5F6672]">
        <input type="checkbox" className="mt-1" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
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
        className="eco-btn eco-btn-primary mt-4 w-full"
        title={!agreed ? "请先勾选份额电子协议" : undefined}
      >
        {agreed ? "确认，去结算" : "请先勾选份额协议"}
      </button>
      <div className="mt-2 text-center text-[11px] text-[#767C85]">
        购买份额需先经乡建DAO 登录；本演示不产生真实资金往来。
      </div>
      <Link href="/csa" className="mt-2 block text-center text-xs text-[#8C6A48] hover:underline">返回份额农园列表</Link>
      <div className="mt-3 rounded bg-[#FBF8F2] px-2 py-1.5 text-[10px] text-[#767C85]">
        协议版本 {AGREEMENT_VERSION} · 下单时写入订单，可核对
      </div>
    </div>
  );
}
