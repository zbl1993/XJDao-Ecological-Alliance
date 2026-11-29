import Link from "next/link";
import FarmScoreExplainer from "@/components/FarmScoreExplainer";
import ShopContent from "@/components/ShopContent";
import { getFarm, productsOfFarm, sharesOfFarm, sortProductsShopScore, toFarmData } from "@/lib/catalog";
import { readDb } from "@/lib/db";
import { REVIEWS } from "@/seed/reviews";
import { withQuota } from "@/lib/quota";
import type { ActivityData, FarmData, ProductData } from "@/components/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "农场店铺",
  description: "农场的当季商品、份额与评价。",
};

export const dynamic = "force-dynamic";

export default async function ShopPage({ params }: { params: Promise<{ farmId: string }> }) {
  const { farmId } = await params;
  const farm = getFarm(farmId);
  if (!farm) {
    return (
      <div className="mx-auto max-w-[1000px] px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold text-[#23272E]">未找到该农场</h1>
        <p className="mt-2 text-sm text-[#5F6672]">请从首页目录或 CSA 农园列表进入。</p>
        <Link href="/" className="eco-btn eco-btn-primary mt-6">返回首页</Link>
      </div>
    );
  }

  const db = readDb();
  const handleOf = new Map(db.users.map((u) => [u.id, u.handle]));
  const dynamicReviews = db.reviews
    .filter((r) => r.farmId === farm.id && r.status === "approved")
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((r) => ({
      id: r.id,
      user: handleOf.get(r.sub) ?? r.sub,
      rating: r.rating,
      text: r.text,
      date: new Date(r.createdAt).toISOString().slice(0, 10),
      channel: "online",
    }));
  const reviewList = [...dynamicReviews, ...REVIEWS.filter((r) => r.farmId === farm.id)];
  const shopSorted = sortProductsShopScore(withQuota(productsOfFarm(farm.id)));
  const products = [...shopSorted.filter((p) => p.quotaState !== "LIMITED"), ...shopSorted.filter((p) => p.quotaState === "LIMITED")] as ProductData[];
  const activities: ActivityData[] = db.activities
    .filter((a) => a.scope === "farm" && a.farmId === farm.id)
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime())
    .map((a) => ({
      id: a.id,
      scope: a.scope,
      farmId: a.farmId,
      title: a.title,
      summary: a.summary,
      startsAt: a.startsAt,
      publish: { status: a.publish?.status ?? "idle", uri: a.publish?.uri, postUrl: a.publish?.postUrl, error: a.publish?.error },
    }));
  const shares = sharesOfFarm(farm.id).map((s) => ({
    id: s.id,
    name: s.name,
    priceCents: s.priceCents,
    periodLabel: s.periodLabel,
    includes: s.includes,
  }));

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-6">
      <div className="mb-3 text-xs text-[#767C85]">
        <Link href="/" className="hover:text-[#2F7D4F]">首页</Link>
        <span> / </span>
        <Link href="/csa" className="hover:text-[#2F7D4F]">CSA 份额农园</Link>
        <span> / </span>
        <span className="text-[#23272E]">{farm.name}</span>
      </div>
      <ShopContent
        farm={toFarmData(farm)}
        products={products}
        activities={activities}
        shares={shares}
        primaryShareId={shares[0]?.id ?? null}
        reviews={reviewList}
      />
      <FarmScoreExplainer farm={farm} />
    </div>
  );
}
