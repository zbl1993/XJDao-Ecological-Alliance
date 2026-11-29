"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminEmpty } from "@/components/AdminHeader";

export type AdminRequestData = {
  id: string;
  farmId: string;
  farmName: string;
  sub: string;
  kind: string;
  certNo: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  fileName: string;
  fileSize: number;
  status: string;
  submittedAt: number;
  rejectReason?: string;
};

export default function AdminReviewList({ requests }: { requests: AdminRequestData[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function review(id: string, decision: "approve" | "reject") {
    let reason: string | undefined;
    if (decision === "reject") {
      const input = window.prompt("驳回原因（将展示给商户）", "材料不完整，请补充有效期页");
      if (input === null) return;
      reason = input;
    }
    setBusy(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/cert-requests/" + id + "/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ decision, reason }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage(decision === "approve" ? "已通过，商户可切换生态市场" : "已驳回并记录原因");
        router.refresh();
      } else {
        setMessage(json?.error?.message || "操作失败");
      }
    } catch {
      setMessage("网络异常");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      {message ? <div className="rounded bg-[#EAF3EE] px-4 py-2 text-sm text-[#2F7D4F]">{message}</div> : null}
      {requests.length === 0 ? (
        <AdminEmpty
          icon="🪪"
          title="暂无待审核申请"
          desc="农场在「我的农场资质」提交认证材料后会出现在这里；审核通过即可切换生态市场，驳回需写清原因。"
        />
      ) : (
        requests.map((r) => (
          <div key={r.id} className="eco-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold text-[#23272E]">{r.farmName}</span>
              <span className="rounded bg-[#fdf3e5] px-2 py-0.5 text-xs text-[#E08A2E]">审核中</span>
              <span className="text-xs text-[#767C85]">提交账号：{r.sub} · {new Date(r.submittedAt).toLocaleString("zh-CN")}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-[#5F6672]">
              <div>认证类型：{r.kind === "alliance" ? "联盟参与式认证" : "国家认可农产品认证"}</div>
              <div>证书编号：{r.certNo}</div>
              <div>有效期：{r.validFrom} ~ {r.validTo}</div>
              <div>发证机构：{r.issuer}</div>
              <div>证件文件：<a href={"/api/cert-requests/" + r.id + "/file"} target="_blank" rel="noreferrer" className="text-[#2F7D4F] hover:underline">{r.fileName}（{(r.fileSize / 1024).toFixed(0)} KB）</a></div>
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" disabled={busy === r.id} onClick={() => review(r.id, "approve")} className="eco-btn eco-btn-primary !py-1.5 text-xs">
                {busy === r.id ? "处理中…" : "审核通过"}
              </button>
              <button type="button" disabled={busy === r.id} onClick={() => review(r.id, "reject")} className="eco-btn eco-btn-ghost !py-1.5 text-xs">
                驳回
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
