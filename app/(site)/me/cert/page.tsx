import Link from "next/link";
import CertPanel, { type CertFarmData } from "@/components/CertPanel";
import { readDb, ensureFresh } from "@/lib/db";
import { canEco, ensureFarmOverrides } from "@/lib/market";
import { toFarmData } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { FARMS } from "@/seed/content";
import { listCertificationHistory } from "@/lib/certifications";
import type { Metadata } from "next";
import StatusPanel from "@/components/StatusPanel";

export const metadata: Metadata = {
  title: "我的农场资质",
  description: "上传证件、查看审核状态并切换上架市场。",
};

export const dynamic = "force-dynamic";

export default async function MeCertPage() {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <StatusPanel
          icon="🪪"
          title="我的农场资质"
          desc="上传证件、查看审核状态、切换上架市场需要先登录（乡建DAO）。"
          primary={{ href: "/api/auth/start?next=%2Fme%2Fcert", label: "乡建DAO 登录" }}
          secondary={{ href: "/me", label: "返回我的" }}
        />
      </div>
    );
  }
  ensureFarmOverrides();
  const db = readDb();
  const owned = FARMS.filter((f) => f.ownerSub === auth.user.sub);
  const farms: CertFarmData[] = owned.map((farm) => ({
    farm: toFarmData(farm),
    canEco: canEco(farm),
    certifications: farm.certifications,
    requests: db.certRequests
      .filter((r) => r.farmId === farm.id)
      .sort((a, b) => b.submittedAt - a.submittedAt),
    history: listCertificationHistory(farm.id).slice(0, 8),
  }));

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      <div className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2F7D4F] to-[#6f9a5f] px-7 py-6 text-white shadow-[0_14px_36px_rgba(35,60,40,0.18)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 88% 15%, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 22px)" }}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs tracking-widest text-white/70">商户中心</div>
            <h1 className="mt-1 text-[28px] font-semibold">我的农场资质</h1>
            <p className="mt-1 text-xs leading-6 text-white/80">
              当前账号：{auth.user.handle}（sub: {auth.user.sub}） · 上传证件 → 联盟审核 → 通过后可切换上架市场。
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5">名下农场 {farms.length} 个</span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5">已认证 {farms.filter((f) => f.canEco).length} 个</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5">演示环境 · 审核即时生效</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/me" className="rounded-lg bg-white/15 px-3 py-1.5 text-xs text-white transition hover:bg-white/25">返回我的</Link>
            <Link href="/admin/cert" className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#2F7D4F] transition hover:bg-[#EAF3EE]">运营审核台</Link>
          </div>
        </div>
      </div>

      {farms.length === 0 ? (
        <div className="eco-card px-6 py-14 text-center">
          <p className="text-sm text-[#5F6672]">当前账号名下还没有农场。演示账号「阿荣」拥有「彝乡果园」。</p>
          <Link href="/me" className="eco-btn eco-btn-primary mt-4">返回我的</Link>
        </div>
      ) : (
        <CertPanel farms={farms} />
      )}

      <div className="eco-card mt-4 p-4 text-xs leading-6 text-[#5F6672]">
        <div className="mb-1 text-sm font-semibold text-[#23272E]">资质与市场规则</div>
        <div>· 上传证件 → 联盟审核（演示即时审核）→ 通过后可切换生态市场，即时生效；</div>
        <div>· 生态市场要求有效「联盟参与式认证」或国家认可认证；无证农场只能上架农家市场，不冒充认证；</div>
        <div>· 同一农场只出现在一个市场，切换前二次确认并列出影响；认证到期次日自动回落农家市场。</div>
        <Link href="/legal/rules" className="mt-1 inline-block text-[#2F7D4F] hover:underline">查看认证规则与指标说明 ›</Link>
      </div>
    </div>
  );
}
