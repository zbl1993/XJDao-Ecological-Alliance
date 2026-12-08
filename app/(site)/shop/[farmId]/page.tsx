import FarmScoreExplainer from "@/components/FarmScoreExplainer";
import ShopContent from "@/components/ShopContent";
import ShopHeader from "@/components/ShopHeader";
import type { ShopNotice } from "@/components/ShopNoticeCarousel";
import { getFarm, productsOfFarm, sharesOfFarm, shopCatalogTree, sortProductsShopScore } from "@/lib/catalog";
import { effectiveMarket } from "@/lib/market";
import { readDb, ensureFresh } from "@/lib/db";
import { withQuota } from "@/lib/quota";
import { REVIEWS } from "@/seed/reviews";
import type { ActivityData, ProductData } from "@/components/types";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ farmId: string }> }): Promise<Metadata> {
  const { farmId } = await params;
  const farm = getFarm(farmId);
  return {
    title: farm?.name ?? "农场店铺",
    description: farm ? farm.name + " · " + farm.slogan + " · 生态联盟农场店铺主页" : "农场店铺主页",
  };
}

function noticeCards(notices: string[]): ShopNotice[] {
  const icons = ["📢", "🚚", "🧺", "🌱", "🛡"];
  const titles = ["上新", "配送", "自提", "种植", "说明"];
  const cards: ShopNotice[] = notices.map((text, i) => ({ icon: icons[i % icons.length], title: titles[i % titles.length], text }));
  if (cards.length < 3) {
    cards.push({ icon: "🚚", title: "配送", text: "按份额周期或订单约定时间配送，同城支持自提；冷链商品单独包装。" });
    cards.push({ icon: "🛡", title: "认证", text: "农场认证与信用信息由联盟审核，可在店铺信息中查看。" });
  }
  return cards;
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ farmId: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  await ensureFresh();
  const { farmId } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const farm = getFarm(farmId);
  if (!farm) {
    return (
      <div className="mx-auto max-w-[1000px] px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold text-[#23272E]">未找到该农场</h1>
        <p className="mt-2 text-sm text-[#5F6672]">请从首页目录或 CSA 农园列表进入。</p>
        <a href="/" className="eco-btn eco-btn-primary mt-6">返回首页</a>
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
  const categories = shopCatalogTree(farm.id).categories;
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
  const market = effectiveMarket(farm);

  return (
    <>
      <ShopHeader
        farm={{
          id: farm.id,
          name: farm.name,
          market,
          cert: farm.cert,
          creditRating: farm.creditRating,
          acceptsRice: farm.acceptsRice,
          hue: farm.hue,
          city: farm.city,
          district: farm.district,
          slogan: farm.slogan,
          rating: farm.rating,
        }}
        initialQuery={q}
      />
      <div className="mx-auto max-w-[1600px] px-6 py-4 pr-[92px]">
        <ShopContent
          farm={{ ...farm, market }}
          categories={categories}
          products={products}
          activities={activities}
          shares={shares}
          primaryShareId={shares[0]?.id ?? null}
          reviews={reviewList}
          notices={noticeCards(farm.notices)}
          query={q}
          explainer={<FarmScoreExplainer farm={farm} />}
        />
      </div>
    </>
  );
}
