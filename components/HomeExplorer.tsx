"use client";

import { useState } from "react";
import ActivityList from "@/components/ActivityList";
import CategorySidebar from "@/components/CategorySidebar";
import CategorySections from "@/components/CategorySections";
import HeroBanner from "@/components/HeroBanner";
import Toast from "@/components/Toast";
import type { ActivityData, Cat1Data } from "@/components/types";

export default function HomeExplorer({
  categories,
  activities,
}: {
  categories: Cat1Data[];
  activities: ActivityData[];
}) {
  const [activeId, setActiveId] = useState(categories.find((c) => c.name === "蔬菜菌菇")?.id ?? categories[0]?.id ?? "");
  const [toast, setToast] = useState<string | null>(null);
  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <CategorySidebar categories={categories} activeId={activeId} onSelect={setActiveId} />
      <div className="min-w-0 flex-1">
        <HeroBanner onTip={setToast} />
        {active ? <CategorySections cat1={active} onTip={setToast} /> : null}
        <ActivityList activities={activities} heading="联盟动态" />
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
