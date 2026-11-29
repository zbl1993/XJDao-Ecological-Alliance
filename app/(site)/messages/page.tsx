import Link from "next/link";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">消息</h1>
          <p className="mt-2 text-sm text-[#5F6672]">站内信需要登录后查看。</p>
          <a href="/api/auth/start?next=%2Fmessages" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
        </div>
      </div>
    );
  }
  const db = readDb();
  const orders = db.orders.filter((o) => o.userId === auth.user.id).sort((a, b) => b.createdAt - a.createdAt).slice(0, 10);
  const messages: { id: string; title: string; body: string; time: number; tone: string }[] = [];
  for (const o of orders) {
    if (o.status === "paid") messages.push({ id: o.id + "-paid", title: "支付成功", body: "订单 " + o.id + " 已支付，农场将按承诺时效发货。", time: o.paidAt ?? o.createdAt, tone: "green" });
    if ((o.fulfillment?.status === "shipped" || o.fulfillment?.status === "delivered") && o.fulfillment?.shippedAt) {
      messages.push({ id: o.id + "-ship", title: "已发货", body: "订单 " + o.id + " 已由 " + (o.fulfillment.carrier ?? "农场") + " 发出，物流单号 " + (o.fulfillment.trackingNo ?? "-") + "。", time: o.fulfillment.shippedAt, tone: "green" });
    }
    if (o.status === "unpaid") messages.push({ id: o.id + "-unpaid", title: "待支付", body: "订单 " + o.id + " 尚未支付，可在订单详情继续支付。", time: o.createdAt, tone: "amber" });
  }
  messages.sort((a, b) => b.time - a.time);

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">消息</h1>
          <p className="mt-1 text-sm text-[#5F6672]">一期为站内信只读列表；短信与推送二期接入。</p>
        </div>
        <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
      </div>
      {messages.length === 0 ? (
        <div className="eco-card px-6 py-14 text-center text-sm text-[#767C85]">暂无消息</div>
      ) : (
        <div className="space-y-2">
          {messages.map((m) => (
            <div key={m.id} className="eco-card p-4">
              <div className="flex items-center gap-2">
                <span className={"rounded px-2 py-0.5 text-xs " + (m.tone === "green" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#fdf3e5] text-[#E08A2E]")}>{m.title}</span>
                <span className="text-xs text-[#767C85]">{new Date(m.time).toLocaleString("zh-CN")}</span>
              </div>
              <p className="mt-1 text-sm text-[#5F6672]">{m.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
