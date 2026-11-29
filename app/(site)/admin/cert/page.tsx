import Link from "next/link";
import AdminReviewList, { type AdminRequestData } from "@/components/AdminReviewList";
import { isAdminSub } from "@/lib/admin";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { FARMS } from "@/seed/content";

export const dynamic = "force-dynamic";

export default async function AdminCertPage() {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">运营审核台</h1>
          <p className="mt-2 text-sm text-[#5F6672]">请先用联盟运营账号（演示：李思 / lisi）登录。</p>
          <a href="/api/auth/start?next=%2Fadmin%2Fcert" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
        </div>
      </div>
    );
  }
  if (!isAdminSub(auth.user.sub)) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">无审核权限</h1>
          <p className="mt-2 text-sm text-[#5F6672]">当前账号 {auth.user.handle}（sub: {auth.user.sub}）不是联盟运营账号。演示可用 lisi 登录后审核。</p>
          <Link href="/me" className="eco-btn eco-btn-primary mt-6">返回我的</Link>
        </div>
      </div>
    );
  }
  const db = readDb();
  const pending: AdminRequestData[] = db.certRequests
    .filter((r) => r.status === "pending")
    .sort((a, b) => a.submittedAt - b.submittedAt)
    .map((r) => ({
      id: r.id,
      farmId: r.farmId,
      farmName: FARMS.find((f) => f.id === r.farmId)?.name ?? r.farmId,
      sub: r.sub,
      kind: r.kind,
      certNo: r.certNo,
      issuer: r.issuer,
      validFrom: r.validFrom,
      validTo: r.validTo,
      fileName: r.fileName,
      fileSize: r.fileSize,
      status: r.status,
      submittedAt: r.submittedAt,
      rejectReason: r.rejectReason,
    }));

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">运营审核台 · 资质</h1>
          <p className="mt-1 text-sm text-[#5F6672]">审核通过后，商户即可在「我的农场资质」切换生态市场。当前操作人：{auth.user.handle}。</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/orders" className="eco-btn eco-btn-ghost !py-1.5 text-xs">订单发货台</Link>
          <Link href="/admin/after-sales" className="eco-btn eco-btn-ghost !py-1.5 text-xs">售后处理台</Link>
          <Link href="/admin/commission" className="eco-btn eco-btn-ghost !py-1.5 text-xs">佣金台账</Link>
          <Link href="/me/cert" className="eco-btn eco-btn-ghost !py-1.5 text-xs">我的农场资质</Link>
          <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
        </div>
      </div>
      <AdminReviewList requests={pending} />
    </div>
  );
}
