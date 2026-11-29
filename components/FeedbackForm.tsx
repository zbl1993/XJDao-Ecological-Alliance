"use client";

import { useState } from "react";

const TYPES = [
  { key: "product", label: "商品问题" },
  { key: "logistics", label: "物流问题" },
  { key: "aftersales", label: "售后问题" },
  { key: "feature", label: "功能建议" },
  { key: "other", label: "其他" },
];

export default function FeedbackForm() {
  const [type, setType] = useState("product");
  const [content, setContent] = useState("");
  const [contact, setContact] = useState("");
  const [orderId, setOrderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<{ id: string; status: string } | null>(null);

  if (ticket) {
    return (
      <div className="eco-card p-8 text-center">
        <div className="text-sm font-medium text-[#2F7D4F]">反馈已提交，工单已创建（演示环境）</div>
        <p className="mt-2 text-xs text-[#767C85]">工单号：<span className="font-mono text-[#23272E]">{ticket.id}</span> · 状态：待处理</p>
        <p className="mt-1 text-xs text-[#767C85]">可在本页下方「我的反馈工单」查看处理进度与回复。</p>
        <button type="button" onClick={() => setTicket(null)} className="eco-btn eco-btn-ghost mt-4 text-xs">再提交一条</button>
      </div>
    );
  }

  return (
    <form
      className="eco-card space-y-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
          const res = await fetch("/api/feedback", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ type, content, contact: contact || undefined, orderId: orderId || undefined }),
          });
          const json = await res.json().catch(() => null);
          if (json?.ok) {
            setTicket({ id: json.data.id, status: json.data.status });
            setContent("");
            setContact("");
            setOrderId("");
          } else {
            setError(json?.error?.message || "提交失败，请重试");
          }
        } catch {
          setError("网络异常，请重试");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className="block text-xs text-[#5F6672]">
        反馈类型
        <select value={type} onChange={(e) => setType(e.target.value)} className="eco-input mt-1 w-full text-sm">
          {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
      </label>
      <label className="block text-xs text-[#5F6672]">
        内容（至少 5 个字）
        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} required minLength={5} className="eco-input mt-1 w-full text-sm" placeholder="请描述你遇到的问题或建议" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-xs text-[#5F6672]">
          关联订单（可选）
          <input value={orderId} onChange={(e) => setOrderId(e.target.value)} className="eco-input mt-1 w-full text-sm" placeholder="ord_..." />
        </label>
        <label className="block text-xs text-[#5F6672]">
          联系方式（可选）
          <input value={contact} onChange={(e) => setContact(e.target.value)} className="eco-input mt-1 w-full text-sm" placeholder="手机号 / 乡建DAO handle" />
        </label>
      </div>
      {error ? <div className="rounded bg-[#fdecea] px-3 py-2 text-xs text-[#c0392b]">{error}</div> : null}
      <button type="submit" disabled={busy} className="eco-btn eco-btn-primary">{busy ? "提交中…" : "提交反馈"}</button>
    </form>
  );
}
