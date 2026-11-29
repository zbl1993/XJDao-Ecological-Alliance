import ActivityList from "@/components/ActivityList";
import CSACard from "@/components/CSACard";
import HomeExplorer from "@/components/HomeExplorer";
import ProvincePanel from "@/components/ProvincePanel";
import { productCounts } from "@/lib/catalog";
import { readDb } from "@/lib/db";
import { CATEGORIES } from "@/seed/catalog";
import { FARMS, PROVINCES, PROVINCE_CITIES } from "@/seed/content";
import type { ActivityData, Cat1Data, FarmData } from "@/components/types";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = readDb();
  const counts = productCounts();
  const categories: Cat1Data[] = CATEGORIES.map((cat1) => ({
    id: cat1.id,
    name: cat1.name,
    children: cat1.children.map((cat2) => ({
      id: cat2.id,
      name: cat2.name,
      items: cat2.items.map((cat3) => ({
        name: cat3.name,
        seasonMonths: cat3.seasonMonths,
        count: counts[cat3.name] ?? 0,
      })),
    })),
  }));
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
      <HomeExplorer categories={categories} activities={activities} />
      <aside className="w-[240px] shrink-0 space-y-4">
        <CSACard />
        <ProvincePanel provinces={PROVINCES} cities={PROVINCE_CITIES} farms={FARMS as FarmData[]} />
      </aside>
    </div>
  );
}
