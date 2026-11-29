"use client";

import { useState } from "react";

type Item = { productId: string; title: string };

export default function ReviewOrderForm({ orderId, items }: { orderId: string; items: Item[] }) {
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (items.length === 0) return null;

  async function submit(productId: string) {
    setBusy(productId);
    setMessage(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderId, productId, rating: ratings[productId] ?? 5, text: texts[productId] ?? "" }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setDone((d) => ({ ...d, [productId]: true }));
        setMessage("评价已提交，会展示在农场店铺页（只读列表）");
      } else {
        setMessage(json?.error?.message || "提交失败");
      }
    } catch {
      setMessage("网络异常");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="eco-card mb-4 p-4">
      <h2 className="mb-1 text-sm font-semibold">评价商品（已购可评）</h2>
      <p className="mb-3 text-xs text-[#767C85]">仅本订单商品可评，每个商品限评 1 次；评价展示在对应农场店铺页。</p>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.productId} className="rounded border border-[#f0ece2] px-3 py-2">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium text-[#23272E]">{item.title}</span>
              {done[item.productId] ? <span className="rounded bg-[#EAF3EE] px-2 py-0.5 text-xs text-[#2F7D4F]">已评价</span> : null}
            </div>
            {!done[item.productId] ? (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#767C85]">评分</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRatings((r) => ({ ...r, [item.productId]: n }))}
                    className={"rounded px-1.5 py-0.5 text-sm " + ((ratings[item.productId] ?? 5) >= n ? "text-[#E08A2E]" : "text-[#d8d2c6]")}
                    aria-label={"评分 " + n}
                  >
                    ★
                  </button>
                ))}
                <input
                  value={texts[item.productId] ?? ""}
                  onChange={(e) => setTexts((t) => ({ ...t, [item.productId]: e.target.value }))}
                  placeholder="说说商品如何（至少 2 个字）"
                  className="eco-input ml-2 min-w-[260px] flex-1 text-xs"
                />
                <button type="button" disabled={busy === item.productId} onClick={() => submit(item.productId)} className="eco-btn eco-btn-primary !py-1 text-xs">
                  {busy === item.productId ? "提交中…" : "提交评价"}
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {message ? <div className="mt-2 text-xs text-[#2F7D4F]">{message}</div> : null}
    </div>
  );
}
