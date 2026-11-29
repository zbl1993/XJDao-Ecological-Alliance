import Link from "next/link";
import AdminOrders, { type AdminOrderData } from "@/components/AdminOrders";
import { isAdminSub } from "@/lib/admin";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { FARMS } from "@/seed/content";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">订单发货台</h1>
          <p className="mt-2 text-sm text-[#5F6672]">请先用联盟运营账号（演示：李思 / lisi）登录。</p>
          <a href="/api/auth/start?next=%2Fadmin%2Forders" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
        </div>
      </div>
    );
  }
  if (!isAdminSub(auth.user.sub)) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">无发货权限</h1>
          <p className="mt-2 text-sm text-[#5F6672]">当前账号不是联盟运营账号。演示可用 lisi 登录。</p>
          <Link href="/me" className="eco-btn eco-btn-primary mt-6">返回我的</Link>
        </div>
      </div>
    );
  }
  const db = readDb();
  const users = new Map(db.users.map((u) => [u.id, u]));
  const orders: AdminOrderData[] = db.orders
    .filter((o) => o.status === "paid")
    .sort((a, b) => (b.paidAt ?? b.createdAt) - (a.paidAt ?? a.createdAt))
    .slice(0, 20)
    .map((o) => ({
      id: o.id,
      createdAt: o.createdAt,
      userHandle: users.get(o.userId)?.handle ?? "未知用户",
      farmNames: Array.from(new Set(o.items.map((i) => i.farmName))),
      goodsCents: o.goodsCents ?? o.amountCents,
      shippingFeeCents: o.shippingFeeCents ?? 0,
      totalCents: o.totalCents ?? o.amountCents,
      status: o.status,
      fulfillment: o.fulfillment ?? { status: "pending" },
    }));

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">运营发货台</h1>
          <p className="mt-1 text-sm text-[#5F6672]">已支付订单发货：填写承运商与物流单号后，用户订单详情会显示物流状态。当前操作人：{auth.user.handle}。</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/cert" className="eco-btn eco-btn-ghost !py-1.5 text-xs">资质审核台</Link>
          <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
        </div>
      </div>
      <AdminOrders orders={orders} />
    </div>
  );
}
