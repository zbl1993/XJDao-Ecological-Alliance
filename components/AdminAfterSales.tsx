"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminEmpty } from "@/components/AdminHeader";

export type AfterSalesItem = {
  id: string;
  orderId: string;
  sub: string;
  reason: string;
  status: string;
  createdAt: number;
  reply?: string;
  history: { status: "pending" | "approved" | "rejected"; at: number; actorSub?: string; reply?: string }[];
};

const STATUS: Record<string, string> = { pending: "处理中", approved: "已受理", rejected: "已驳回" };

export default function AdminAfterSales({ items }: { items: AfterSalesItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function review(id: string, decision: "approve" | "reject") {
    const reply = window.prompt(decision === "approve" ? "受理说明（将展示给用户）" : "驳回原因（将展示给用户）", decision === "approve" ? "已受理，48 小时内按原路退款/补发" : "不符合售后条件，已驳回");
    if (reply === null) return;
    setBusy(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/after-sales/" + id + "/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ decision, reply }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage(decision === "approve" ? "已受理售后，订单进入退款处理中" : "已驳回售后");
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
      {items.length === 0 ? (
        <AdminEmpty
          icon="🛟"
          title="暂无售后申请"
          desc="用户在订单详情提交售后原因后会出现在这里；受理后订单进入退款处理中，驳回需填写处理说明。"
        />
      ) : (
        items.map((r) => (
          <div key={r.id} className="eco-card p-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-mono text-xs">{r.orderId}</span>
              <span className="text-xs text-[#767C85]">提交账号：{r.sub} · {new Date(r.createdAt).toLocaleString("zh-CN")}</span>
              <span className={"ml-auto rounded px-2 py-0.5 text-xs " + (r.status === "pending" ? "bg-[#fdf3e5] text-[#E08A2E]" : r.status === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#fdecea] text-[#c0392b]")}>
                {STATUS[r.status] ?? r.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#5F6672]">{r.reason}</p>
            {r.reply ? <p className="mt-1 text-xs text-[#8C6A48]">处理说明：{r.reply}</p> : null}
            {r.history.length > 0 ? (
              <div className="mt-2 rounded-lg bg-[#FBF8F2] px-3 py-2">
                <div className="mb-1 text-[11px] text-[#7a746a]">处理流转（{r.history.length} 条）</div>
                <div className="space-y-1">
                  {r.history.map((h, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-2 text-[11px] text-[#5F6672]">
                      <span className="w-32 shrink-0 text-[#7a746a]">{new Date(h.at).toLocaleString("zh-CN")}</span>
                      <span className={"rounded-full px-2 py-0.5 " + (h.status === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : h.status === "rejected" ? "bg-[#fdecea] text-[#c0392b]" : "bg-[#fdf3e5] text-[#E08A2E]")}>
                        {STATUS[h.status] ?? h.status}
                      </span>
                      {h.actorSub ? <span>操作人 {h.actorSub}</span> : null}
                      {h.reply ? <span className="truncate">{h.reply}</span> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {r.status === "pending" ? (
              <div className="mt-2 flex gap-2">
                <button type="button" disabled={busy === r.id} onClick={() => review(r.id, "approve")} className="eco-btn eco-btn-primary !py-1.5 text-xs">受理退款/补发</button>
                <button type="button" disabled={busy === r.id} onClick={() => review(r.id, "reject")} className="eco-btn eco-btn-ghost !py-1.5 text-xs">驳回</button>
              </div>
            ) : null}
          </div>
        ))
      )}
    </div>
  );
}
