import Link from "next/link";
import { AdminHeader, AdminStats } from "@/components/AdminHeader";
import AdminReviewList, { type AdminRequestData } from "@/components/AdminReviewList";
import { CERT_ACTION_LABEL, listCertificationHistory } from "@/lib/certifications";
import { isAdminSub } from "@/lib/admin";
import { readDb, ensureFresh } from "@/lib/db";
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
  await ensureFresh();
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
  const certHistory = listCertificationHistory().slice(0, 12);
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

      <div className="eco-card mt-4 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">认证变更历史（最近 {certHistory.length} 条）</h2>
          <span className="text-[11px] text-[#7a746a]">certificationHistory 结构：提交 / 审核 / 市场切换留痕</span>
        </div>
        {certHistory.length === 0 ? (
          <div className="rounded-lg bg-[#FBF8F2] px-3 py-6 text-center text-xs text-[#767C85]">暂无认证变更记录</div>
        ) : (
          <div className="space-y-1.5">
            {certHistory.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#f0ece2] px-3 py-2 text-xs text-[#5F6672]">
                <span className="w-36 shrink-0 text-[#7a746a]">{new Date(entry.at).toLocaleString("zh-CN")}</span>
                <span className="font-mono text-[#23272E]">{entry.farmId}</span>
                <span className={
                  "rounded-full px-2 py-0.5 " +
                  (entry.action === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : entry.action === "rejected" ? "bg-[#fdecea] text-[#c0392b]" : entry.action === "market_switched" ? "bg-[#f7efe3] text-[#8C6A48]" : "bg-[#fdf3e5] text-[#E08A2E]")
                }>
                  {CERT_ACTION_LABEL[entry.action]}
                </span>
                {entry.actorSub ? <span>操作人 {entry.actorSub}</span> : null}
                {entry.snapshot?.certNo ? <span className="font-mono text-[11px]">{entry.snapshot.certNo}</span> : null}
                {entry.note ? <span className="truncate text-[#c0392b]">原因：{entry.note}</span> : null}
                {entry.meta ? <span className="truncate font-mono text-[10px] text-[#7a746a]">{JSON.stringify(entry.meta)}</span> : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
