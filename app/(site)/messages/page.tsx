import Link from "next/link";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息",
  description: "站内信：支付、物流与售后通知。",
};

export const dynamic = "force-dynamic";

type MsgType = "payment" | "logistics" | "aftersales";
type Message = { id: string; type: MsgType; title: string; body: string; time: number; orderId?: string };

const TYPE_META: Record<MsgType, { label: string; icon: string; cls: string; filter: string }> = {
  payment: { label: "支付", icon: "💳", cls: "bg-[#EAF3EE] text-[#2F7D4F]", filter: "payment" },
  logistics: { label: "物流", icon: "🚚", cls: "bg-[#fdf3e5] text-[#E08A2E]", filter: "logistics" },
  aftersales: { label: "售后", icon: "🛟", cls: "bg-[#f7efe3] text-[#8C6A48]", filter: "aftersales" },
};

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "payment", label: "支付" },
  { key: "logistics", label: "物流" },
  { key: "aftersales", label: "售后" },
];

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-14">
        <div className="eco-card p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF3EE] text-2xl">✉️</div>
          <h1 className="text-2xl font-semibold text-[#23272E]">消息</h1>
          <p className="mt-2 text-sm text-[#5F6672]">站内信需要登录后查看。演示环境只汇总订单相关通知。</p>
          <a href="/api/auth/start?next=%2Fmessages" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
        </div>
      </div>
    );
  }
  const sp = await searchParams;
  const filter = ["payment", "logistics", "aftersales"].includes(sp.type ?? "") ? (sp.type as string) : "all";

  const db = readDb();
  const orders = db.orders.filter((o) => o.userId === auth.user.id).sort((a, b) => b.createdAt - a.createdAt);
  const messages: Message[] = [];
  for (const o of orders) {
    if (o.status === "paid") {
      messages.push({ id: o.id + "-paid", type: "payment", title: "支付成功", body: "订单 " + o.id + " 已支付，农场将按承诺时效发货。", time: o.paidAt ?? o.createdAt, orderId: o.id });
    }
    if (o.status === "unpaid") {
      messages.push({ id: o.id + "-unpaid", type: "payment", title: "待支付", body: "订单 " + o.id + " 尚未支付，可在订单详情继续支付。", time: o.createdAt, orderId: o.id });
    }
    if (o.fulfillment?.shippedAt || o.fulfillment?.status === "shipped" || o.fulfillment?.status === "delivered" || o.fulfillment?.status === "refunding") {
      messages.push({
        id: o.id + "-ship",
        type: "logistics",
        title: o.fulfillment?.status === "delayed" ? "延迟发货" : o.fulfillment?.status === "refunding" ? "退款处理中" : "已发货",
        body:
          o.fulfillment?.status === "delayed"
            ? "订单 " + o.id + " 延迟发货：" + (o.fulfillment.delayReason ?? "农场正在协调") + "。"
            : "订单 " + o.id + " 已由 " + (o.fulfillment?.carrier ?? "农场") + " 发出，物流单号 " + (o.fulfillment?.trackingNo ?? "-") + "。",
        time: o.fulfillment?.shippedAt ?? o.paidAt ?? o.createdAt,
        orderId: o.id,
      });
    }
  }
  for (const as of db.afterSales.filter((r) => r.sub === auth.user.sub).sort((a, b) => b.createdAt - a.createdAt)) {
    messages.push({
      id: as.id,
      type: "aftersales",
      title: as.status === "approved" ? "售后已受理" : as.status === "rejected" ? "售后被驳回" : "售后处理中",
      body: "订单 " + as.orderId + " 的售后：" + (as.reply ?? as.reason),
      time: as.reviewedAt ?? as.createdAt,
      orderId: as.orderId,
    });
  }
  messages.sort((a, b) => b.time - a.time);
  const filtered = filter === "all" ? messages : messages.filter((m) => m.type === filter);
  const counts: Record<string, number> = { all: messages.length };
  for (const key of ["payment", "logistics", "aftersales"] as MsgType[]) counts[key] = messages.filter((m) => m.type === key).length;

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">消息</h1>
          <p className="mt-1 text-sm text-[#5F6672]">一期为站内信只读列表（支付 / 物流 / 售后），短信与推送二期接入。</p>
        </div>
        <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
      </div>

      <div className="eco-card mb-4 flex flex-wrap items-center gap-2 p-2">
        {FILTERS.map((item) => {
          const active = filter === item.key;
          return (
            <Link
              key={item.key}
              href={"/messages?type=" + item.key}
              className={
                "rounded-lg px-3 py-1.5 text-sm transition " +
                (active ? "bg-[#2F7D4F] text-white" : "text-[#5F6672] hover:bg-[#F3F8F4] hover:text-[#2F7D4F]")
              }
            >
              {item.label}
              <span className={"ml-1.5 rounded-full px-1.5 text-[11px] " + (active ? "bg-white/20" : "bg-[#FBF8F2] text-[#8C6A48]")}>{counts[item.key] ?? 0}</span>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="eco-card px-6 py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF8F2] text-2xl">📭</div>
          <div className="text-sm text-[#5F6672]">暂无{filter === "all" ? "" : TYPE_META[filter as MsgType].label}消息</div>
          <Link href="/" className="eco-btn eco-btn-ghost mt-4 !py-1.5 text-xs">去首页逛逛</Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((m) => {
            const meta = TYPE_META[m.type];
            return (
              <div key={m.id} className="eco-card flex items-start gap-3 p-4 transition hover:shadow-[0_8px_20px_rgba(35,39,46,0.08)]">
                <span className={"flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base " + meta.cls}>{meta.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={"rounded-full px-2 py-0.5 text-[11px] " + meta.cls}>{meta.label}</span>
                    <span className="text-sm font-medium text-[#23272E]">{m.title}</span>
                    <span className="ml-auto text-[11px] text-[#9a938a]">{new Date(m.time).toLocaleString("zh-CN")}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-[#5F6672]">{m.body}</p>
                  {m.orderId ? (
                    <Link href={"/order/" + m.orderId} className="mt-1 inline-block text-xs text-[#2F7D4F] hover:underline">
                      查看订单 {m.orderId} ›
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="eco-card mt-4 p-4 text-xs leading-6 text-[#767C85]">
        <div className="mb-1 text-sm font-semibold text-[#23272E]">通知设置</div>
        <div>· 关键节点（支付成功 / 已发货 / 售后处理）默认开启站内信；短信与推送二期接入。</div>
        <div>· 演示环境不会发送真实短信或外部通知。</div>
      </div>
    </div>
  );
}
