import HomeExplorer from "@/components/HomeExplorer";
import ProvincePanel from "@/components/ProvincePanel";
import Link from "next/link";
import { catalogTree, toFarmData } from "@/lib/catalog";
import { effectiveCaseCount } from "@/lib/cases";
import { readDb, ensureFresh } from "@/lib/db";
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
  await ensureFresh();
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
    <div className="home-page">
      <div className="home-layout">
        <HomeExplorer categories={categories} activities={activities} market={market} me={me} />
        <aside className="home-side" aria-label="联盟公示与区域">
          <section className="eco-card home-panel" aria-labelledby="home-notice-title">
            <div className="home-panel-head">
              <svg className="home-panel-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2.8 14.5 5l3.2-.2.6 3.1 2.4 2.1-1.7 2.8 1 3-3 1.2-1.4 2.9-3.2-.7-2.4 2.1-2.4-2.1-3.2.7-1.4-2.9-3-1.2 1-3L1.3 10l2.4-2.1.6-3.1 3.2.2L12 2.8Z" />
                <path d="m8.6 12.2 2.3 2.3 4.5-4.7" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <h2 id="home-notice-title">联盟公示</h2>
              <span className="home-panel-live">生效中</span>
            </div>
            <ul className="home-notice-list">
              <li className="is-new">
                认证规则与指标口径 <b>v1.0</b> 生效
              </li>
              <li>
                生态市场：<b>{ecoFarmCount}</b> 家认证农场 · <span className="whitespace-nowrap"><b>{ecoProductCount}</b> 件商品</span>
              </li>
              <li>
                农家市场：<span className="whitespace-nowrap"><b>{ruralProductCount}</b> 件商品（未经认证）</span>
              </li>
              <li>
                本期新增认证：<b>{approvedCerts}</b> 家
              </li>
              <li>处置记录：{caseCount > 0 ? caseCount + " 起生效" : "无"}</li>
            </ul>
            <Link href="/legal/rules" className="home-notice-link">
              查看规则与处置流程
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
              </svg>
            </Link>
          </section>
          <ProvincePanel provinces={PROVINCES} cities={PROVINCE_CITIES} farms={farms} market={market} />
        </aside>
      </div>
    </div>
  );
}