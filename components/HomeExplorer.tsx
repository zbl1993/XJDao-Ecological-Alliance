"use client";

import { useState } from "react";
import ActivityList from "@/components/ActivityList";
import CSACard from "@/components/CSACard";
import CategorySidebar from "@/components/CategorySidebar";
import CategorySections from "@/components/CategorySections";
import HeroBanner from "@/components/HeroBanner";
import Toast from "@/components/Toast";
import type { ActivityData, Cat1Data } from "@/components/types";

export default function HomeExplorer({
  categories,
  activities,
  market,
}: {
  categories: Cat1Data[];
  activities: ActivityData[];
  market: "eco" | "rural";
}) {
  const preferred =
    categories.find((c) => c.name === "蔬菜菌菇" && (c.supply ?? 0) > 0) ??
    categories.find((c) => (c.supply ?? 0) > 0) ??
    categories[0];
  const [activeId, setActiveId] = useState(preferred?.id ?? "");
  const [toast, setToast] = useState<string | null>(null);
  const active = categories.find((c) => c.id === activeId) ?? preferred;

  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <CategorySidebar categories={categories} activeId={activeId} onSelect={setActiveId} />
      <div className="min-w-0 flex-1">
        <HeroBanner onTip={setToast} />
        {active ? <CategorySections cat1={active} onTip={setToast} /> : null}
        <ActivityList activities={activities} heading="联盟动态" />
      </div>
      <div className="w-[128px] shrink-0">
        <div className="sticky top-4">
          <CSACard />
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
