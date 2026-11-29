"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminEmpty } from "@/components/AdminHeader";

export type AdminOrderData = {
  id: string;
  createdAt: number;
  userHandle: string;
  farmNames: string[];
  goodsCents: number;
  shippingFeeCents: number;
  totalCents: number;
  status: string;
  fulfillment: { status: string; carrier?: string; trackingNo?: string; shippedAt?: number; delayReason?: string };
};

const STATUS_LABEL: Record<string, string> = { pending: "待发货", delayed: "延迟发货", shipped: "已发货", delivered: "已签收", refunding: "退款处理中" };

export default function AdminOrders({ orders }: { orders: AdminOrderData[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [forms, setForms] = useState<Record<string, { carrier: string; trackingNo: string }>>({});

  function getForm(id: string) {
    return forms[id] ?? { carrier: "顺丰（演示）", trackingNo: "SF" + Date.now().toString().slice(-8) + id.slice(-4) };
  }

  async function ship(id: string) {
    const form = getForm(id);
    setBusy(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/orders/" + id + "/ship", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ carrier: form.carrier, trackingNo: form.trackingNo }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage("已发货：" + form.carrier + " " + form.trackingNo);
        router.refresh();
      } else {
        setMessage(json?.error?.message || "发货失败");
      }
    } catch {
      setMessage("网络异常");
    } finally {
      setBusy(null);
    }
  }

  async function delay(id: string) {
    const reason = window.prompt("延迟发货原因（将展示给用户）", "产区暴雨导致道路中断，预计延迟 1 天发货");
    if (reason === null) return;
    setBusy(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/orders/" + id + "/ship", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "delay", reason }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage("已标记延迟发货：" + reason);
        router.refresh();
      } else {
        setMessage(json?.error?.message || "操作失败");
      }
    } catch {
      setMessage("网络异常");
    } finally {
      setBusy(null);
    }
  }

  async function deliver(id: string) {
    setBusy(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/orders/" + id + "/ship", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "deliver" }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage("已标记签收");
        router.refresh();
      } else {
        setMessage(json?.error?.message || "操作失败");
      }
    } catch {
      setMessage("网络异常");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      {message ? <div className="rounded bg-[#EAF3EE] px-4 py-2 text-sm text-[#2F7D4F]">{message}</div> : null}
      {orders.length === 0 ? (
        <AdminEmpty
          icon="📦"
          title="暂无已支付订单"
          desc="用户完成稻米或法币支付后订单会出现在这里，可填写承运商与物流单号发货，或标记延迟发货并说明原因。"
        />
      ) : (
        orders.map((o) => {
          const f = o.fulfillment;
          return (
            <div key={o.id} className="eco-card p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono text-xs text-[#23272E]">{o.id}</span>
                <span className="text-xs text-[#767C85]">下单人：{o.userHandle} · {new Date(o.createdAt).toLocaleString("zh-CN")}</span>
                <span className={"ml-auto rounded px-2 py-0.5 text-xs " + (f.status === "pending" ? "bg-[#fdf3e5] text-[#E08A2E]" : "bg-[#EAF3EE] text-[#2F7D4F]")}>
                  {STATUS_LABEL[f.status] ?? f.status}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#5F6672]">
                农场：{o.farmNames.join(" / ")} · 商品 ¥{(o.goodsCents / 100).toFixed(2)} · 运费 ¥{(o.shippingFeeCents / 100).toFixed(2)} · 实付 ¥{(o.totalCents / 100).toFixed(2)}
              </div>
              {f.status === "pending" ? (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    value={getForm(o.id).carrier}
                    onChange={(e) => setForms((s) => ({ ...s, [o.id]: { ...getForm(o.id), carrier: e.target.value } }))}
                    className="eco-input w-[150px] text-xs"
                    placeholder="承运商"
                  />
                  <input
                    value={getForm(o.id).trackingNo}
                    onChange={(e) => setForms((s) => ({ ...s, [o.id]: { ...getForm(o.id), trackingNo: e.target.value } }))}
                    className="eco-input w-[220px] text-xs"
                    placeholder="物流单号"
                  />
                  <button type="button" disabled={busy === o.id} onClick={() => ship(o.id)} className="eco-btn eco-btn-primary !py-1.5 text-xs">
                    {busy === o.id ? "处理中…" : "发货"}
                  </button>
                  <button type="button" disabled={busy === o.id} onClick={() => delay(o.id)} className="eco-btn eco-btn-ghost !py-1.5 text-xs">
                    延迟发货
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#5F6672]">
                  <span>承运商：{f.carrier ?? "-"}</span>
                  <span className="font-mono">单号：{f.trackingNo ?? "-"}</span>
                  {f.delayReason ? <span>延迟原因：{f.delayReason}</span> : null}
                  {f.status === "shipped" ? (
                    <button type="button" disabled={busy === o.id} onClick={() => deliver(o.id)} className="eco-btn eco-btn-ghost !py-1 text-xs">
                      标记签收
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
