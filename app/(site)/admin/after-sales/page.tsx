import Link from "next/link";
import { AdminHeader, AdminStats } from "@/components/AdminHeader";
import AdminAfterSales, { type AfterSalesItem } from "@/components/AdminAfterSales";
import { isAdminSub } from "@/lib/admin";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "售后处理台",
  description: "受理或驳回用户售后申请。",
};

export const dynamic = "force-dynamic";

export default async function AdminAfterSalesPage() {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">售后处理台</h1>
          <p className="mt-2 text-sm text-[#5F6672]">请先用联盟运营账号（演示：李思 / lisi）登录。</p>
          <a href="/api/auth/start?next=%2Fadmin%2Fafter-sales" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
        </div>
      </div>
    );
  }
  if (!isAdminSub(auth.user.sub)) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">无处理权限</h1>
          <Link href="/me" className="eco-btn eco-btn-primary mt-6">返回我的</Link>
        </div>
      </div>
    );
  }
  const db = readDb();
  const asStats = {
    pending: db.afterSales.filter((r) => r.status === "pending").length,
    approved: db.afterSales.filter((r) => r.status === "approved").length,
    rejected: db.afterSales.filter((r) => r.status === "rejected").length,
    total: db.afterSales.length,
  };
  const items: AfterSalesItem[] = db.afterSales.slice().sort((a, b) => b.createdAt - a.createdAt).map((r) => ({
    id: r.id,
    orderId: r.orderId,
    sub: r.sub,
    reason: r.reason,
    status: r.status,
    createdAt: r.createdAt,
    reply: r.reply,
  }));

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <AdminHeader
        title="售后处理台"
        subtitle="生鲜质量问题按《交易规则》处理：受理后订单进入「退款处理中」，处理说明会回写订单详情；稻米段退款走人工台账。"
        active="after-sales"
        operator={auth.user.handle}
      />
      <AdminStats
        items={[
          { label: "处理中", value: asStats.pending, hint: "48 小时内审核", tone: "amber" },
          { label: "已受理", value: asStats.approved, tone: "green" },
          { label: "已驳回", value: asStats.rejected, tone: "red" },
          { label: "累计申请", value: asStats.total },
        ]}
      />
      <AdminAfterSales items={items} />
    </div>
  );
}
