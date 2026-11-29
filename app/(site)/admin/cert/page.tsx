import Link from "next/link";
import { AdminHeader, AdminStats } from "@/components/AdminHeader";
import AdminReviewList, { type AdminRequestData } from "@/components/AdminReviewList";
import { isAdminSub } from "@/lib/admin";
import { readDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { FARMS } from "@/seed/content";
import type { Metadata } from "next";
import StatusPanel from "@/components/StatusPanel";

export const metadata: Metadata = {
  title: "资质审核台",
  description: "运营审核农场认证材料。",
};

export const dynamic = "force-dynamic";

export default async function AdminCertPage() {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <StatusPanel
          icon="🪪"
          title="运营审核台"
          desc="请先用联盟运营账号（演示：李思 / lisi）登录，审核农场认证材料。"
          primary={{ href: "/api/auth/start?next=%2Fadmin%2Fcert", label: "乡建DAO 登录" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  if (!isAdminSub(auth.user.sub)) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <StatusPanel
          icon="🔒"
          title="无审核权限"
          desc={"当前账号 " + auth.user.handle + "（sub: " + auth.user.sub + "）不是联盟运营账号。演示可用 lisi 登录后审核。"}
          tone="amber"
          primary={{ href: "/me", label: "返回我的" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  const db = readDb();
  const certStats = {
    pending: db.certRequests.filter((r) => r.status === "pending").length,
    approved: db.certRequests.filter((r) => r.status === "approved").length,
    rejected: db.certRequests.filter((r) => r.status === "rejected").length,
    farms: new Set(db.certRequests.map((r) => r.farmId)).size,
  };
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
      <AdminHeader
        title="运营审核台 · 资质"
        subtitle="审核农场提交的认证材料：通过后商户可在「我的农场资质」切换生态市场，驳回需写清原因并回传给商户。"
        active="cert"
        operator={auth.user.handle}
      />
      <AdminStats
        items={[
          { label: "待审核", value: certStats.pending, hint: "按提交时间排队", tone: "amber" },
          { label: "已通过", value: certStats.approved, tone: "green" },
          { label: "已驳回", value: certStats.rejected, tone: "red" },
          { label: "涉及农场", value: certStats.farms, hint: "去重后数量" },
        ]}
      />
      <AdminReviewList requests={pending} />
    </div>
  );
}
