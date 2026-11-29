import ActivityList from "@/components/ActivityList";
import CSACard from "@/components/CSACard";
import HomeExplorer from "@/components/HomeExplorer";
import ProvincePanel from "@/components/ProvincePanel";
import { catalogTree, toFarmData } from "@/lib/catalog";
import { readDb } from "@/lib/db";
import { resolveMarket } from "@/lib/market";
import { farmsForMarket } from "@/lib/market";
import { PROVINCES, PROVINCE_CITIES } from "@/seed/content";
import type { ActivityData } from "@/components/types";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const db = readDb();
  const { categories } = catalogTree(market);
  const farms = farmsForMarket(market).map(toFarmData);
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
      <HomeExplorer categories={categories} activities={activities} market={market} />
      <aside className="w-[240px] shrink-0 space-y-4">
        <CSACard />
        <ProvincePanel provinces={PROVINCES} cities={PROVINCE_CITIES} farms={farms} market={market} />
      </aside>
    </div>
  );
}
