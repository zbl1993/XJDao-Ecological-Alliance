"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { riceOf, yuan } from "@/lib/cart";

type OrderData = {
  status: "unpaid" | "paid" | "expired";
  transactionId: string | null;
  amountCents: number;
  amountRice: string | null;
  deliveryCount: number;
  checks: Record<string, boolean> | null;
  verifyStatus: string;
  verifyOk: boolean;
  lastVerification: { ok: boolean; checks: Record<string, boolean>; at: number } | null;
  order: {
    id: string;
    items: { productId: string; title: string; priceCents: number; qty: number; unit: string; farmName: string }[];
    amountCents: number;
    status: string;
    createdAt: number;
  };
  attempt: { externalOrderId: string; status: string; amountRice: string } | null;
  mode: string;
};

const VERIFY_LABEL: Record<string, string> = {
  paid: "已支付",
  pending: "待支付",
  expired: "已过期",
  verify_failed: "核验失败",
  unknown: "未知",
};

const CHECK_LABELS: [string, string][] = [
  ["id", "支付单 ID 一致"],
  ["external", "外部订单号一致"],
  ["point", "积分 ID 一致"],
  ["amount", "金额一致"],
  ["status", "状态 succeeded 且有流水号"],
];

function statusView(status: string) {
  if (status === "paid") return { title: "支付成功", tone: "text-[#2F7D4F]", bg: "bg-[#EAF3EE]", desc: "五项核验全部通过，订单已交付。" };
  if (status === "expired") return { title: "支付已过期", tone: "text-[#8C6A48]", bg: "bg-[#f7efe3]", desc: "支付单已过期，请回到结算页重新发起支付。" };
  return { title: "待支付", tone: "text-[#E08A2E]", bg: "bg-[#fdf3e5]", desc: "支付单已创建，等待收银台确认。" };
}

export default function OrderPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId;
  const [data, setData] = useState<OrderData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [repaying, setRepaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/orders/" + encodeURIComponent(orderId as string), { cache: "no-store" });
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (res.status === 401) {
          setError("unauthorized");
        } else if (!json?.ok) {
          setError(json?.error?.message || "订单不存在");
        } else {
          setData(json.data as OrderData);
        }
      } catch {
        if (!cancelled) setError("网络异常");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function repay() {
    if (!orderId || repaying) return;
    setRepaying(true);
    setPayError(null);
    try {
      const res = await fetch("/api/orders/" + encodeURIComponent(orderId) + "/repay", { method: "POST" });
      const json = await res.json().catch(() => null);
      if (json?.ok && json.data?.redirectUrl) {
        window.location.href = json.data.redirectUrl;
        return;
      }
      setPayError(json?.error?.message || "重新支付失败，请重试");
    } catch {
      setPayError("网络异常，请重试");
    } finally {
      setRepaying(false);
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-[900px] px-6 py-16 text-center text-sm text-[#767C85]">正在查询订单与支付状态…</div>;
  }
  if (error === "unauthorized") {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold">请先登录</h1>
        <p className="mt-2 text-sm text-[#5F6672]">订单只能由下单账号查看。</p>
        <a href="/api/auth/start?next=%2Fme" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold">{error || "订单不存在"}</h1>
        <Link href="/me" className="eco-btn eco-btn-primary mt-6">回到我的页面</Link>
      </div>
    );
  }

  const view = statusView(data.status);
  const checks = data.checks ?? data.lastVerification?.checks ?? null;

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <div className={"eco-card mb-4 p-6 " + view.bg}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className={"text-[28px] font-semibold " + view.tone}>{view.title}</h1>
            <p className="mt-1 text-sm text-[#5F6672]">{view.desc}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#767C85]">应付金额</div>
            <div className="text-2xl font-semibold text-[#23272E]">¥{yuan(data.amountCents)}</div>
            <div className="text-xs text-[#8C6A48]">{data.amountRice ?? riceOf(data.amountCents)} 稻米</div>
          </div>
        </div>
      </div>

      <div className="eco-card mb-4 p-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-[#767C85]">订单号：</span><span className="font-mono">{data.order.id}</span></div>
          <div><span className="text-[#767C85]">外部订单号：</span><span className="font-mono">{data.attempt?.externalOrderId ?? "-"}</span></div>
          <div><span className="text-[#767C85]">支付流水号：</span><span className="font-mono">{data.transactionId ?? "-"}</span></div>
          <div><span className="text-[#767C85]">交付次数：</span><span className={data.deliveryCount === 1 ? "font-semibold text-[#2F7D4F]" : "text-[#c0392b]"}>{data.deliveryCount}</span></div>
          <div><span className="text-[#767C85]">查单结果：</span><span>{VERIFY_LABEL[data.verifyStatus] ?? data.verifyStatus}</span></div>
          <div><span className="text-[#767C85]">运行模式：</span><span>{data.mode === "mock" ? "mock（模拟环境）" : "real（真实乡建DAO）"}</span></div>
        </div>
      </div>

      <div className="eco-card mb-4 p-4">
        <h2 className="mb-2 text-sm font-semibold">五项核验</h2>
        <div className="grid grid-cols-5 gap-2 text-xs">
          {CHECK_LABELS.map(([key, label]) => {
            const ok = checks ? Boolean(checks[key]) : null;
            return (
              <div key={key} className={"rounded border px-2 py-2 text-center " + (ok ? "border-[#2F7D4F] bg-[#EAF3EE] text-[#2F7D4F]" : "border-[#e5dfd2] bg-[#FBF8F2] text-[#767C85]")}>
                <div className="text-base">{ok ? "✓" : ok === false ? "✕" : "·"}</div>
                <div className="mt-1 leading-4">{label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="eco-card mb-4 p-4">
        <h2 className="mb-2 text-sm font-semibold">商品清单</h2>
        {data.order.items.map((item) => (
          <div key={item.productId} className="flex justify-between border-b border-[#f5f0e6] py-2 text-sm last:border-b-0">
            <span>{item.title} <span className="text-xs text-[#767C85]">({item.farmName} · {item.unit})</span></span>
            <span>×{item.qty} · ¥{yuan(item.priceCents * item.qty)}</span>
          </div>
        ))}
      </div>

      {data.status !== "paid" ? (
        <div className="mb-4 rounded-lg border border-[#f0e2c8] bg-[#fdf8ee] p-4 text-center">
          <div className="text-sm text-[#8C6A48]">
            {data.status === "expired" ? "支付单已过期，可重新发起支付（沿用同一订单，生成新的支付单）。" : "尚未支付，可继续支付。"}
          </div>
          <button type="button" onClick={repay} disabled={repaying} className="eco-btn eco-btn-primary mt-3">
            {repaying ? "正在创建新的支付单…" : "重新支付"}
          </button>
          {payError ? <div className="mt-2 text-xs text-[#c0392b]">{payError}</div> : null}
        </div>
      ) : null}
      <div className="flex justify-center gap-3">
        <Link href="/" className="eco-btn eco-btn-primary">返回首页</Link>
        <Link href="/me" className="eco-btn eco-btn-ghost">查看我的订单</Link>
      </div>
    </div>
  );
}
