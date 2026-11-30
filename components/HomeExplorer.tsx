"use client";

import { useState } from "react";
import CSACard from "@/components/CSACard";
import CategorySidebar from "@/components/CategorySidebar";
import CategorySections from "@/components/CategorySections";
import HeroBanner from "@/components/HeroBanner";
import Toast from "@/components/Toast";
import type { ActivityData, Cat1Data } from "@/components/types";

type Me = { handle: string; sub: string; scopes: string[] } | null;

export default function HomeExplorer({
  categories,
  activities,
  market,
  me,
}: {
  categories: Cat1Data[];
  activities: ActivityData[];
  market: "eco" | "rural";
  me: Me;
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
        {/* 主宣传图 + CSA 份额农园：两列合计宽度 = 下方三级目录区域宽度 */}
        <div className="flex gap-4">
          <div className="min-w-0 flex-1">
            <HeroBanner onTip={setToast} activities={activities} me={me} />
          </div>
          <div className="w-[128px] shrink-0">
            <CSACard />
          </div>
        </div>
        {active ? <CategorySections cat1={active} onTip={setToast} /> : null}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
