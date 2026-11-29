"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { riceOf, yuan } from "@/lib/cart";
import CheckoutSteps from "@/components/CheckoutSteps";
import ReviewOrderForm from "@/components/ReviewOrderForm";
import StatusPanel from "@/components/StatusPanel";
import { PageSkeleton } from "@/components/Skeleton";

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
    deliveryAddress?: { receiverName: string; phone: string; province: string; city: string; district: string; detail: string };
  };
  attempt: { externalOrderId: string; status: string; amountRice: string } | null;
  mode: string;
  channel?: "rice" | "fiat";
  goodsCents?: number;
  shippingFeeCents?: number;
  totalCents?: number;
  shipping?: { farmId: string; farmName: string; goodsCents: number; shippingCents: number; leadTimeDays: number }[];
  fulfillment?: { status: string; carrier?: string; trackingNo?: string; shippedAt?: number; deliveredAt?: number; delayReason?: string };
  afterSales?: {
    id: string;
    reason: string;
    status: string;
    createdAt: number;
    rejectReason?: string;
    reply?: string;
    history?: { status: string; at: number; actorSub?: string; reply?: string }[];
  }[];
  events?: { id: string; type: string; at: number; actorSub?: string; meta?: Record<string, unknown> }[];
  deliverySchedules?: { id: string; shareId: string; periodIndex: number; plannedDate: string; status: string; note?: string }[];
};

const VERIFY_LABEL: Record<string, string> = {
  paid: "已支付",
  pending: "待支付",
  expired: "已过期",
  verify_failed: "核验失败",
  unknown: "未知",
};

function fmt(ts?: number | null): string {
  if (!ts) return "-";
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return (d.getMonth() + 1) + "/" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}

const EVENT_LABEL: Record<string, string> = {
  created: "提交订单",
  paid: "完成支付",
  payment_failed: "支付核验失败",
  payment_expired: "支付已过期",
  shipped: "农场发货",
  delayed: "延迟发货",
  delivered: "确认收货",
  refunding: "退款处理中",
  after_sales_submitted: "提交售后",
  after_sales_approved: "售后已受理",
  after_sales_rejected: "售后被驳回",
  reviewed: "提交评价",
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
  const [afterSalesReason, setAfterSalesReason] = useState("");
  const [afterSalesBusy, setAfterSalesBusy] = useState(false);
  const [afterSalesMessage, setAfterSalesMessage] = useState<string | null>(null);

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

  async function submitAfterSales() {
    if (!orderId || afterSalesBusy) return;
    setAfterSalesBusy(true);
    setAfterSalesMessage(null);
    try {
      const res = await fetch("/api/orders/" + encodeURIComponent(orderId as string) + "/after-sales", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: afterSalesReason }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setAfterSalesMessage("售后申请已提交，联盟将在 48 小时内审核");
        setAfterSalesReason("");
        setTimeout(() => window.location.reload(), 800);
      } else {
        setAfterSalesMessage(json?.error?.message || "提交失败");
      }
    } catch {
      setAfterSalesMessage("网络异常，请重试");
    } finally {
      setAfterSalesBusy(false);
    }
  }

  if (loading) {
    return <PageSkeleton rows={4} />;
  }
  if (error === "unauthorized") {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-16">
        <StatusPanel
          icon="🔐"
          title="请先登录"
          desc="订单只能由下单账号查看。登录后可继续支付、查看物流与提交售后。"
          primary={{ href: "/api/auth/start?next=%2Fme", label: "乡建DAO 登录" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-16">
        <StatusPanel
          icon="📄"
          title={error || "订单不存在"}
          desc="订单可能已被清理，或链接中的订单号有误。可以回到「我的」查看最近订单。"
          tone="amber"
          primary={{ href: "/me", label: "回到我的页面" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }

  const view = statusView(data.status);
  const checks = data.checks ?? data.lastVerification?.checks ?? null;

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <CheckoutSteps current={data.status === "paid" ? 4 : 3} />

      <div className="eco-card mb-4 px-6 py-4">
        {(() => {
          const events = data.events ?? [];
          const eventAt = (...types: string[]): number | null => {
            const found = events.find((e) => types.includes(e.type));
            return found ? found.at : null;
          };
          const f = data.fulfillment ?? { status: "pending" };
          const created = eventAt("created") ?? data.order.createdAt;
          const paid = eventAt("paid") ?? (data.order.status === "paid" ? (data.order as unknown as { paidAt?: number }).paidAt ?? created : null);
          const shipped = eventAt("shipped") ?? (f.status === "shipped" || f.status === "delivered" ? f.shippedAt ?? null : null);
          const delivered = eventAt("delivered") ?? (f.status === "delivered" ? f.deliveredAt ?? null : null);
          const steps = [
            { label: "提交订单", time: created, done: true },
            { label: "完成支付", time: paid, done: Boolean(paid) },
            { label: f.status === "delayed" ? "延迟发货" : "农场发货", time: shipped, done: Boolean(shipped) },
            { label: "确认收货", time: delivered, done: Boolean(delivered) },
          ];
          return (
            <div className="flex items-start">
              {steps.map((s, i) => (
                <div key={s.label} className="flex flex-1 items-start">
                  <div className="flex flex-1 flex-col items-center gap-1">
                    <span
                      className={
                        "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold " +
                        (s.done ? "bg-[#2F7D4F] text-white" : "border border-[#e5dfd2] bg-white text-[#8a8378]")
                      }
                    >
                      {s.done ? "✓" : i + 1}
                    </span>
                    <span className={"text-xs " + (s.done ? "text-[#23272E]" : "text-[#7a746a]")}>{s.label}</span>
                    <span className="text-[10px] text-[#7a746a]">{s.time ? fmt(s.time) : "—"}</span>
                  </div>
                  {i < steps.length - 1 ? (
                    <span className={"mt-3.5 h-px flex-1 " + (steps[i + 1].done ? "bg-[#2F7D4F]" : "bg-[#e5dfd2]")} />
                  ) : null}
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {data.events && data.events.length > 0 ? (
        <details className="eco-card mb-4 px-6 py-3">
          <summary className="cursor-pointer list-none text-sm font-medium text-[#23272E]">
            订单事件记录（{data.events.length} 条）
            <span className="ml-2 text-xs font-normal text-[#7a746a]">从 orderEvents 结构读取，可展开查看</span>
          </summary>
          <div className="mt-3 space-y-2 border-t border-[#f0ece2] pt-3">
            {data.events.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center gap-2 text-xs text-[#5F6672]">
                <span className="w-36 shrink-0 text-[#7a746a]">{new Date(e.at).toLocaleString("zh-CN")}</span>
                <span className="rounded-full bg-[#EAF3EE] px-2 py-0.5 text-[#2F7D4F]">{EVENT_LABEL[e.type] ?? e.type}</span>
                {e.actorSub ? <span className="text-[#7a746a]">操作人 {e.actorSub}</span> : null}
                {e.meta && Object.keys(e.meta).length > 0 ? (
                  <span className="truncate font-mono text-[10px] text-[#7a746a]">{JSON.stringify(e.meta)}</span>
                ) : null}
              </div>
            ))}
          </div>
        </details>
      ) : null}

      <div className={"eco-card mb-4 p-6 " + view.bg}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className={"text-[28px] font-semibold " + view.tone}>{view.title}</h1>
            <p className="mt-1 text-sm text-[#5F6672]">{view.desc}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#767C85]">应付金额（含运费 ¥{yuan(data.shippingFeeCents ?? 0)}）</div>
            <div className="text-2xl font-semibold text-[#23272E]">¥{yuan(data.totalCents ?? data.amountCents)}</div>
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
        <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">五项核验</h2>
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
        <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">商品清单</h2>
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
      {data.order.deliveryAddress ? (
        <div className="eco-card mb-4 p-4">
          <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">收货地址</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5F6672]">
            <span className="font-medium text-[#23272E]">{data.order.deliveryAddress.receiverName}</span>
            <span>{data.order.deliveryAddress.phone}</span>
            <span>{data.order.deliveryAddress.province} {data.order.deliveryAddress.city} {data.order.deliveryAddress.district}</span>
            <span className="w-full text-xs text-[#7a746a]">{data.order.deliveryAddress.detail}</span>
          </div>
        </div>
      ) : null}

      {data.deliverySchedules && data.deliverySchedules.length > 0 ? (
        <div className="eco-card mb-4 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">配送计划（{data.deliverySchedules.length} 期）</h2>
            <span className="text-xs text-[#7a746a]">
              已配送 {data.deliverySchedules.filter((s) => s.status === "delivered").length} / {data.deliverySchedules.length}
              <span className="mx-2 text-[#e5dfd2]">|</span>
              由 deliverySchedules 结构生成
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {data.deliverySchedules.map((s) => (
              <div
                key={s.id}
                className={
                  "rounded-xl border px-3 py-2 text-xs " +
                  (s.status === "delivered"
                    ? "border-[#ece6da] bg-[#FBF8F2] text-[#7a746a]"
                    : s.status === "skipped"
                      ? "border-[#fdecea] bg-[#FDF2F1] text-[#c0392b]"
                      : "border-[#2F7D4F]/30 bg-[#F3F8F4] text-[#2F7D4F]")
                }
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">第 {s.periodIndex} 期</span>
                  <span className={"rounded-full px-1.5 py-0.5 text-[10px] " + (s.status === "delivered" ? "bg-[#EFEBE0] text-[#7a746a]" : s.status === "skipped" ? "bg-[#fdecea] text-[#c0392b]" : "bg-[#2F7D4F] text-white")}>
                    {s.status === "planned" ? "待配送" : s.status === "delivered" ? "已配送" : s.status === "skipped" ? "已跳过" : "已改期"}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11px]">{s.plannedDate}</div>
                {s.note ? <div className="mt-0.5 text-[10px]">{s.note}</div> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="eco-card mb-4 p-4">
        <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">运费与配送</h2>
        {(data.shipping ?? []).length === 0 ? (
          <div className="text-xs text-[#767C85]">该订单为份额订单，配送费含在份额价格内。</div>
        ) : (
          <div className="space-y-1 text-sm">
            {(data.shipping ?? []).map((line) => (
              <div key={line.farmId} className="flex flex-wrap justify-between gap-2 border-b border-[#f5f0e6] py-1 last:border-b-0">
                <span>{line.farmName} · 商品 ¥{yuan(line.goodsCents)} · 预计 {line.leadTimeDays} 天送达</span>
                <span className="text-[#5F6672]">运费 ¥{yuan(line.shippingCents)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-1 text-xs text-[#767C85]">
              <span>商品金额 ¥{yuan(data.goodsCents ?? data.amountCents)}</span>
              <span>运费合计 ¥{yuan(data.shippingFeeCents ?? 0)}</span>
            </div>
          </div>
        )}
      </div>

      {data.status === "paid" ? (
        <ReviewOrderForm
          orderId={data.order.id}
          items={data.order.items.filter((item) => (item as unknown as { kind?: string }).kind !== "share").map((item) => ({ productId: item.productId, title: item.title }))}
        />
      ) : null}

      <div className="eco-card mb-4 p-4">
        <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">物流状态</h2>
        {(() => {
          const f = data.fulfillment ?? { status: "pending" };
          const labels: Record<string, string> = { pending: "待发货", delayed: "延迟发货", shipped: "已发货", delivered: "已签收", refunding: "退款处理中" };
          return (
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-[#767C85]">状态</span>
                <span className={"rounded px-2 py-0.5 text-xs " + (f.status === "shipped" || f.status === "delivered" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#fdf3e5] text-[#E08A2E]")}>
                  {labels[f.status] ?? f.status}
                </span>
              </div>
              {f.status === "shipped" || f.status === "delivered" ? (
                <>
                  <div className="flex justify-between"><span className="text-[#767C85]">承运商</span><span>{f.carrier ?? "-"}</span></div>
                  <div className="flex justify-between"><span className="text-[#767C85]">物流单号</span><span className="font-mono">{f.trackingNo ?? "-"}</span></div>
                </>
              ) : (
                <div className="text-xs text-[#767C85]">常温 48h 内发货 / 冷链 24h 内发货；超时未发货会告警运营。</div>
              )}
              {f.delayReason ? <div className="text-xs text-[#8C6A48]">延迟发货原因：{f.delayReason}</div> : null}
            </div>
          );
        })()}
      </div>

      <div className="eco-card mb-4 p-4">
        <h2 className="mb-2 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold">售后</h2>
        {(data.afterSales ?? []).length > 0 ? (
          <div className="mb-3 space-y-2">
            {(data.afterSales ?? []).map((r) => (
              <div key={r.id} className="rounded border border-[#f0ece2] px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className={"rounded px-1.5 py-0.5 " + (r.status === "pending" ? "bg-[#fdf3e5] text-[#E08A2E]" : r.status === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#fdecea] text-[#c0392b]")}>
                    {r.status === "pending" ? "处理中" : r.status === "approved" ? "已受理" : "已驳回"}
                  </span>
                  <span className="text-[#767C85]">{new Date(r.createdAt).toLocaleString("zh-CN")}</span>
                </div>
                <div className="mt-1 text-[#5F6672]">{r.reason}</div>
                {r.reply ? <div className="mt-1 text-[#8C6A48]">处理说明：{r.reply}</div> : null}
                {r.history && r.history.length > 0 ? (
                  <div className="mt-1.5 space-y-0.5 border-t border-[#f5f0e6] pt-1.5">
                    {r.history.map((h, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2 text-[11px] text-[#7a746a]">
                        <span>{new Date(h.at).toLocaleString("zh-CN")}</span>
                        <span className={"rounded px-1.5 py-0.5 " + (h.status === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : h.status === "rejected" ? "bg-[#fdecea] text-[#c0392b]" : "bg-[#fdf3e5] text-[#E08A2E]")}>
                          {h.status === "pending" ? "提交申请" : h.status === "approved" ? "已受理" : "已驳回"}
                        </span>
                        {h.actorSub ? <span>操作人 {h.actorSub}</span> : null}
                        {h.reply ? <span className="truncate">{h.reply}</span> : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
        {data.status === "paid" ? (
          <div>
            <div className="text-xs text-[#767C85]">生鲜不支持七天无理由，但腐烂/破损/缺斤少两可在 48h 内申请售后（拍照请走联盟客服）。</div>
            <textarea
              value={afterSalesReason}
              onChange={(e) => setAfterSalesReason(e.target.value)}
              rows={2}
              placeholder="请描述售后原因（至少 5 个字）"
              className="eco-input mt-2 w-full text-sm"
            />
            <button type="button" disabled={afterSalesBusy} onClick={submitAfterSales} className="eco-btn eco-btn-ghost mt-2 !py-1.5 text-xs">
              {afterSalesBusy ? "提交中…" : "申请售后"}
            </button>
            {afterSalesMessage ? <span className="ml-2 text-xs text-[#8C6A48]">{afterSalesMessage}</span> : null}
          </div>
        ) : (
          <div className="text-xs text-[#767C85]">订单支付后可申请售后。</div>
        )}
      </div>

      <div className="flex justify-center gap-3">
        <Link href="/" className="eco-btn eco-btn-primary">返回首页</Link>
        <Link href="/me" className="eco-btn eco-btn-ghost">查看我的订单</Link>
      </div>
    </div>
  );
}
