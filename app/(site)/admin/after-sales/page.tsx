import Link from "next/link";
import AdminAfterSales, { type AfterSalesItem } from "@/components/AdminAfterSales";
import { isAdminSub } from "@/lib/admin";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";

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
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">售后处理台</h1>
          <p className="mt-1 text-sm text-[#5F6672]">生鲜质量问题按《交易规则》处理：受理后订单进入退款处理中，稻米段走人工台账。当前操作人：{auth.user.handle}。</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/orders" className="eco-btn eco-btn-ghost !py-1.5 text-xs">发货台</Link>
          <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
        </div>
      </div>
      <AdminAfterSales items={items} />
    </div>
  );
}
