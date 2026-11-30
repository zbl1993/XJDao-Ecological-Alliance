import HomeExplorer from "@/components/HomeExplorer";
import ProvincePanel from "@/components/ProvincePanel";
import Link from "next/link";
import { catalogTree, toFarmData } from "@/lib/catalog";
import { effectiveCaseCount } from "@/lib/cases";
import { readDb } from "@/lib/db";
import { canEco, farmsForMarket, productsForMarket, resolveMarket } from "@/lib/market";
import { currentUser } from "@/lib/session";
import { PROVINCES, PROVINCE_CITIES } from "@/seed/content";
import type { ActivityData } from "@/components/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "首页",
  description: "生态联盟首页：当季食材、CSA 份额农园与联盟动态。",
};

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const db = readDb();
  const auth = await currentUser();
  const me = auth ? { handle: auth.user.handle, sub: auth.user.sub, scopes: auth.session.scopes } : null;
  const { categories } = catalogTree(market);
  const farms = farmsForMarket(market).map(toFarmData);
  const ecoFarmCount = farmsForMarket("eco").filter((f) => canEco(f)).length;
  const ecoProductCount = productsForMarket("eco").length;
  const ruralProductCount = productsForMarket("rural").length;
  const approvedCerts = db.certRequests.filter((r) => r.status === "approved").length;
  const caseCount = effectiveCaseCount();
  const activities: ActivityData[] = db.activities
    .filter((a) => a.scope === "alliance")
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime())
    .map((a) => ({
      id: a.id,
      scope: a.scope,
      farmId: a.farmId,
      title: a.title,
      summary: a.summary,
      startsAt: a.startsAt,
      publish: {
        status: a.publish?.status ?? "idle",
        uri: a.publish?.uri,
        postUrl: a.publish?.postUrl,
        error: a.publish?.error,
      },
    }));

  return (
    <div className="mx-auto flex max-w-[1600px] items-start gap-4 px-6 py-4 pr-[92px]">
      <HomeExplorer categories={categories} activities={activities} market={market} me={me} />
      <aside className="w-[240px] shrink-0 space-y-4 min-[1440px]:w-[267px]">
        <div className="eco-card p-3 text-xs">
          <div className="mb-2 text-sm font-semibold text-[#23272E]">联盟公示</div>
          <ul className="space-y-1 leading-5 text-[#5F6672]">
            <li>· 认证规则与指标口径 v1.0 生效</li>
            <li>· 生态市场：{ecoFarmCount} 家认证农场 · {ecoProductCount} 件商品</li>
            <li>· 农家市场：{ruralProductCount} 件商品（未经认证）</li>
            <li>· 本期新增认证：{approvedCerts} 家</li>
            <li>· 处置记录：{caseCount > 0 ? caseCount + " 起生效" : "无"}</li>
          </ul>
          <Link href="/legal/rules" className="mt-2 inline-block text-[#2F7D4F] hover:underline">查看规则与处置流程 ›</Link>
        </div>
        <ProvincePanel provinces={PROVINCES} cities={PROVINCE_CITIES} farms={farms} market={market} />
      </aside>
    </div>
  );
}
