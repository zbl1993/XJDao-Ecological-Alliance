import Link from "next/link";
import { ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { effectivePreferences, listNotifications } from "@/lib/notifications";
import NotificationPreferencesForm from "@/components/NotificationPreferencesForm";
import type { Metadata } from "next";
import type { NotificationType } from "@/lib/types";
import StatusPanel from "@/components/StatusPanel";
import MarkAllReadButton from "@/components/MarkAllReadButton";

export const metadata: Metadata = {
  title: "消息",
  description: "站内信：支付、物流与售后通知。",
};

export const dynamic = "force-dynamic";

type MsgType = NotificationType;

const TYPE_META: Record<MsgType, { label: string; icon: string; cls: string }> = {
  payment: { label: "支付", icon: "💳", cls: "bg-[#EAF3EE] text-[#2F7D4F]" },
  logistics: { label: "物流", icon: "🚚", cls: "bg-[#fdf3e5] text-[#E08A2E]" },
  aftersales: { label: "售后", icon: "🛟", cls: "bg-[#f7efe3] text-[#8C6A48]" },
  system: { label: "系统", icon: "🔔", cls: "bg-[#F1F5F9] text-[#475569]" },
};

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "payment", label: "支付" },
  { key: "logistics", label: "物流" },
  { key: "aftersales", label: "售后" },
];

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-14">
        <StatusPanel
          icon="✉️"
          title="消息"
          desc="站内信需要登录后查看。演示环境只汇总订单相关的支付、物流与售后通知。"
          primary={{ href: "/api/auth/start?next=%2Fmessages", label: "乡建DAO 登录" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  const sp = await searchParams;
  const filter = ["payment", "logistics", "aftersales"].includes(sp.type ?? "") ? (sp.type as string) : "all";

  const prefRows = effectivePreferences(auth.user.id);
  const prefChannels = ["inbox", "sms", "push"] as const;
  const prefTypes = ["all", "payment", "logistics", "aftersales", "system"] as const;
  const prefInitial = prefChannels.flatMap((channel) =>
    prefTypes.map((type) => ({
      channel,
      type,
      enabled: prefRows.find((p) => p.channel === channel && p.type === type)?.enabled ?? true,
    })),
  );
  const all = listNotifications(auth.user.id);
  const unread = all.filter((n) => !n.readAt).length;
  const filtered = filter === "all" ? all : all.filter((n) => n.type === filter);
  const counts: Record<string, number> = { all: all.length };
  for (const key of ["payment", "logistics", "aftersales"] as MsgType[]) counts[key] = all.filter((n) => n.type === key).length;

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">消息</h1>
          <p className="mt-1 text-sm text-[#5F6672]">
            站内信只读列表（支付 / 物流 / 售后 / 系统通知）{unread > 0 ? " · " + unread + " 条未读" : " · 全部已读"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MarkAllReadButton unread={unread} />
          <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
        </div>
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
          <div className="mt-1 text-xs text-[#7a746a]">下单、发货或提交售后后，系统会把关键节点写进这里。</div>
          <Link href="/" className="eco-btn eco-btn-primary mt-4 !py-1.5 text-xs">去首页逛逛</Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => {
            const meta = TYPE_META[n.type];
            return (
              <div
                key={n.id}
                className={
                  "eco-card flex items-start gap-3 p-4 transition hover:shadow-[0_8px_20px_rgba(35,39,46,0.08)] " +
                  (!n.readAt ? "border-l-[3px] border-l-[#2F7D4F]" : "")
                }
              >
                <span className={"flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base " + meta.cls}>{meta.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={"rounded-full px-2 py-0.5 text-[11px] " + meta.cls}>{meta.label}</span>
                    <span className="text-sm font-medium text-[#23272E]">{n.title}</span>
                    {!n.readAt ? <span className="h-1.5 w-1.5 rounded-full bg-[#E08A2E]" title="未读" /> : null}
                    <span className="ml-auto text-[11px] text-[#7a746a]">{new Date(n.createdAt).toLocaleString("zh-CN")}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-[#5F6672]">{n.body}</p>
                  {n.orderId ? (
                    <Link href={"/order/" + n.orderId} className="mt-1 inline-block text-xs text-[#2F7D4F] hover:underline">
                      查看订单 {n.orderId} ›
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="eco-card mt-4 p-4">
        <NotificationPreferencesForm initial={prefInitial} />
        <div className="mt-3 border-t border-[#f0ece2] pt-2 text-xs leading-6 text-[#5F6672]">
          <div>· 关键节点（支付成功 / 已发货 / 售后处理）默认写入站内信；短信与推送二期接入。</div>
          <div>· 站内信按用户维度存储（notifications 集合），标记已读会写回 readAt 字段。</div>
          <div>· 关闭某渠道/类型后，事件发生时不会写入对应通知；历史消息不受影响。</div>
          <div>· 演示环境不会发送真实短信或外部通知。</div>
        </div>
      </div>
    </div>
  );
}
