"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CertRequest, CertificationHistoryEntry, FarmCertification } from "@/lib/types";
import type { FarmData } from "@/components/types";

export type CertFarmData = {
  farm: FarmData;
  canEco: boolean;
  certifications: FarmCertification[];
  requests: CertRequest[];
  history: CertificationHistoryEntry[];
};

function fmt(ts?: number): string {
  if (!ts) return "-";
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}

const STATUS_LABEL: Record<string, string> = { pending: "审核中", approved: "已通过", rejected: "已驳回" };

export default function CertPanel({ farms }: { farms: CertFarmData[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(farmId: string, form: HTMLFormElement) {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const formData = new FormData(form);
      const res = await fetch("/api/farms/" + farmId + "/certifications", { method: "POST", body: formData });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage("资质已提交，状态：审核中。联盟运营审核通过后可切换生态市场。");
        form.reset();
        router.refresh();
      } else {
        setError(json?.error?.message || "上传失败，请重试");
      }
    } catch {
      setError("网络异常，请重试");
    } finally {
      setBusy(false);
    }
  }

  async function switchMarket(farm: CertFarmData, target: "eco" | "rural") {
    const label = target === "eco" ? "生态市场" : "农家市场";
    const impact =
      target === "eco"
        ? "切换到生态市场后：商品进入生态检索边界；展示联盟参与式认证；需要持有效认证。"
        : "切换到农家市场后：商品进入农家检索边界；展示「农家自产·未经认证」；CSA 份额不可售。";
    if (!window.confirm("确认将「" + farm.farm.name + "」切换到" + label + "？\n\n" + impact)) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/farms/" + farm.farm.id + "/market", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ market: target, confirmed: true }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setMessage("已切换到" + label + "，可在首页/分类页看到变化。");
        router.refresh();
      } else {
        setError(json?.error?.message || "切换失败");
      }
    } catch {
      setError("网络异常，请重试");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {message ? <div className="rounded bg-[#EAF3EE] px-4 py-2 text-sm text-[#2F7D4F]">{message}</div> : null}
      {error ? <div className="rounded bg-[#fdecea] px-4 py-2 text-sm text-[#c0392b]">{error}</div> : null}

      {farms.map((item) => {
        const pending = item.requests.filter((r) => r.status === "pending");
        return (
          <div key={item.farm.id} className="eco-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-[#23272E]">{item.farm.name}</h2>
              <span className="rounded bg-[#FBF8F2] px-2 py-0.5 text-xs text-[#5F6672]">
                当前市场：{item.farm.market === "eco" ? "生态产品" : "农家产品"}
              </span>
              <span className={"rounded px-2 py-0.5 text-xs " + (item.canEco ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#f7efe3] text-[#8C6A48]")}>
                {item.canEco ? "具备生态市场准入（持有效认证）" : "暂无有效认证，只能上架农家市场"}
              </span>
              <Link href={"/shop/" + item.farm.id} className="ml-auto text-xs text-[#2F7D4F] hover:underline">查看店铺 ›</Link>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-[#23272E]">已生效资质</h3>
                {item.certifications.length === 0 ? (
                  <div className="rounded bg-[#FBF8F2] px-3 py-2 text-xs text-[#767C85]">暂无有效认证</div>
                ) : (
                  <div className="space-y-2">
                    {item.certifications.map((c) => (
                      <div key={c.id} className="rounded border border-[#f0ece2] px-3 py-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#23272E]">{c.certNo}</span>
                          <span className="rounded bg-[#EAF3EE] px-1.5 py-0.5 text-[#2F7D4F]">{c.kind === "alliance" ? "联盟参与式认证" : "国家认可认证"}</span>
                          <span className={"rounded px-1.5 py-0.5 " + (c.validTo >= new Date().toISOString().slice(0, 10) ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#fdecea] text-[#c0392b]")}>
                            有效期至 {c.validTo}
                          </span>
                        </div>
                        <div className="mt-1 text-[#767C85]">发证方：{c.issuer} · <a href={c.fileUrl} target="_blank" rel="noreferrer" className="text-[#2F7D4F] hover:underline">查看证件扫描件</a></div>
                      </div>
                    ))}
                  </div>
                )}

                <h3 className="mb-2 mt-4 text-sm font-semibold text-[#23272E]">审核记录</h3>
                {item.requests.length === 0 ? (
                  <div className="rounded bg-[#FBF8F2] px-3 py-2 text-xs text-[#767C85]">暂无提交记录</div>
                ) : (
                  <div className="space-y-2">
                    {item.requests.map((r) => (
                      <div key={r.id} className="rounded border border-[#f0ece2] px-3 py-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{r.certNo}</span>
                          <span className={"rounded px-1.5 py-0.5 " + (r.status === "pending" ? "bg-[#fdf3e5] text-[#E08A2E]" : r.status === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#fdecea] text-[#c0392b]")}>
                            {STATUS_LABEL[r.status]}
                          </span>
                          <span className="text-[#767C85]">提交于 {fmt(r.submittedAt)}</span>
                        </div>
                        {r.rejectReason ? <div className="mt-1 text-[#c0392b]">驳回原因：{r.rejectReason}</div> : null}
                      </div>
                    ))}
                  </div>
                )}

                <h3 className="mb-2 mt-4 text-sm font-semibold text-[#23272E]">认证变更历史</h3>
                {item.history.length === 0 ? (
                  <div className="rounded bg-[#FBF8F2] px-3 py-2 text-xs text-[#767C85]">暂无变更记录</div>
                ) : (
                  <div className="space-y-1.5">
                    {item.history.map((h) => (
                      <div key={h.id} className="flex flex-wrap items-center gap-2 rounded border border-[#f0ece2] px-3 py-1.5 text-[11px] text-[#5F6672]">
                        <span className="text-[#7a746a]">{fmt(h.at)}</span>
                        <span className={
                          "rounded px-1.5 py-0.5 " +
                          (h.action === "approved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : h.action === "rejected" ? "bg-[#fdecea] text-[#c0392b]" : h.action === "market_switched" ? "bg-[#f7efe3] text-[#8C6A48]" : "bg-[#fdf3e5] text-[#E08A2E]")
                        }>
                          {h.action === "submitted" ? "提交认证" : h.action === "approved" ? "审核通过" : h.action === "rejected" ? "审核驳回" : h.action === "market_switched" ? "切换市场" : h.action}
                        </span>
                        {h.actorSub ? <span>操作人 {h.actorSub}</span> : null}
                        {h.snapshot?.certNo ? <span className="font-mono">{h.snapshot.certNo}</span> : null}
                        {h.note ? <span className="text-[#c0392b]">原因：{h.note}</span> : null}
                        {h.meta ? <span className="font-mono text-[#7a746a]">{JSON.stringify(h.meta)}</span> : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-[#23272E]">提交 / 更新资质</h3>
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    upload(item.farm.id, e.currentTarget);
                  }}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs text-[#5F6672]">
                      认证类型
                      <select name="kind" className="eco-input mt-1 w-full text-sm">
                        <option value="alliance">联盟参与式认证（联盟内规）</option>
                        <option value="organic">国家认可农产品认证</option>
                      </select>
                    </label>
                    <label className="text-xs text-[#5F6672]">
                      证书编号
                      <input name="certNo" required defaultValue={"EA-" + new Date().getFullYear() + "-"} className="eco-input mt-1 w-full text-sm" />
                    </label>
                    <label className="text-xs text-[#5F6672]">
                      有效期自
                      <input name="validFrom" type="date" required className="eco-input mt-1 w-full text-sm" />
                    </label>
                    <label className="text-xs text-[#5F6672]">
                      有效期至
                      <input name="validTo" type="date" required className="eco-input mt-1 w-full text-sm" />
                    </label>
                  </div>
                  <label className="block text-xs text-[#5F6672]">
                    发证机构
                    <input name="issuer" defaultValue="生态联盟" className="eco-input mt-1 w-full text-sm" />
                  </label>
                  <label className="block text-xs text-[#5F6672]">
                    证件扫描件（PDF / JPG / PNG，≤5MB）
                    <input name="file" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp" className="mt-1 block w-full text-xs" />
                  </label>
                  <button type="submit" disabled={busy} className="eco-btn eco-btn-primary w-full !py-2 text-sm">
                    {busy ? "提交中…" : pending.length > 0 ? "再次提交（审核中）" : "提交资质审核"}
                  </button>
                </form>

                <h3 className="mb-2 mt-4 text-sm font-semibold text-[#23272E]">切换上架市场</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy || !item.canEco || item.farm.market === "eco"}
                    title={!item.canEco ? "需要先通过认证审核" : undefined}
                    onClick={() => switchMarket(item, "eco")}
                    className="eco-btn eco-btn-primary flex-1 !py-1.5 text-xs"
                  >
                    上架生态市场
                  </button>
                  <button
                    type="button"
                    disabled={busy || item.farm.market === "rural"}
                    onClick={() => switchMarket(item, "rural")}
                    className="eco-btn eco-btn-ghost flex-1 !py-1.5 text-xs"
                  >
                    上架农家市场
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-[#767C85]">
                  有证农场可在生态/农家之间二选一；无证农场只能上架农家市场。切换前会二次确认并展示影响清单。
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
