import Link from "next/link";
import { AdminHeader, AdminStats } from "@/components/AdminHeader";
import AdminOrders, { type AdminOrderData } from "@/components/AdminOrders";
import { isAdminSub } from "@/lib/admin";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { FARMS } from "@/seed/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "订单发货台",
  description: "已支付订单发货与延迟处理。",
};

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
  const paidOrders = db.orders.filter((o) => o.status === "paid");
  const orderStats = {
    pending: paidOrders.filter((o) => (o.fulfillment?.status ?? "pending") === "pending" || o.fulfillment?.status === "delayed").length,
    shipped: paidOrders.filter((o) => o.fulfillment?.status === "shipped").length,
    delivered: paidOrders.filter((o) => o.fulfillment?.status === "delivered").length,
    refunding: paidOrders.filter((o) => o.fulfillment?.status === "refunding").length,
  };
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
      <AdminHeader
        title="运营发货台"
        subtitle="已支付订单发货：填写承运商与物流单号后，用户订单详情会显示物流状态；暴雨/封路等情况可标记延迟发货并说明原因。"
        active="orders"
        operator={auth.user.handle}
      />
      <AdminStats
        items={[
          { label: "待发货", value: orderStats.pending, hint: "常温 48h / 冷链 24h", tone: "amber" },
          { label: "已发货", value: orderStats.shipped, tone: "green" },
          { label: "已签收", value: orderStats.delivered },
          { label: "退款处理中", value: orderStats.refunding, hint: "来自售后受理", tone: "red" },
        ]}
      />
      <AdminOrders orders={orders} />
    </div>
  );
}
