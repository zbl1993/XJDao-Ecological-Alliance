import Link from "next/link";
import CertPanel, { type CertFarmData } from "@/components/CertPanel";
import { readDb } from "@/lib/db";
import { canEco, ensureFarmOverrides } from "@/lib/market";
import { toFarmData } from "@/lib/catalog";
import { currentUser } from "@/lib/session";
import { FARMS } from "@/seed/content";

export const dynamic = "force-dynamic";

export default async function MeCertPage() {
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">我的农场资质</h1>
          <p className="mt-2 text-sm text-[#5F6672]">上传证件、查看审核状态、切换上架市场需要先登录（乡建DAO）。</p>
          <a href="/api/auth/start?next=%2Fme%2Fcert" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
          <Link href="/me" className="eco-btn eco-btn-ghost ml-2 mt-6">返回我的</Link>
        </div>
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
  }));

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">我的农场资质</h1>
          <p className="mt-1 text-sm text-[#5F6672]">
            当前账号：{auth.user.handle}（sub: {auth.user.sub}） · 联盟审核通过后可切换上架市场。
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
          <Link href="/admin/cert" className="eco-btn eco-btn-ghost !py-1.5 text-xs">运营审核台（演示）</Link>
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
