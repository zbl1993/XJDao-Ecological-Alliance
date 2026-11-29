import Link from "next/link";
import FarmCard from "@/components/FarmCard";
import FarmBannerArt from "@/components/FarmBannerArt";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import SortBar from "@/components/SortBar";
import { CATEGORIES, findCat3, nearbyFarms, productCounts, productsByCat3, sortProducts, toFarmData, type SortKey } from "@/lib/catalog";
import { marketLabel, resolveMarket } from "@/lib/market";
import { withQuota } from "@/lib/quota";
import type { ProductData } from "@/components/types";
import type { Metadata } from "next";
import StatusPanel from "@/components/StatusPanel";

export const metadata: Metadata = {
  title: "分类商品",
  description: "按目录浏览当季在售商品。",
};

export const dynamic = "force-dynamic";

function safeDecode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ cat3: string }>;
  searchParams: Promise<{ market?: string; sort?: string; order?: string }>;
}) {
  const { cat3 } = await params;
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const sortKey = (["default", "power", "distance", "price", "support"].includes(sp.sort ?? "") ? sp.sort : "default") as SortKey;
  const order = sp.order === "desc" ? "desc" : "asc";
  const name = safeDecode(cat3);
  const found = findCat3(name);
  const farms = nearbyFarms(5, market).map(toFarmData);
  const counts = productCounts(market);
  const cat2Group = found ? CATEGORIES.find((c1) => c1.name === found.cat1.name)?.children.find((c2) => c2.name === found.cat2.name) : undefined;
  const siblings = (cat2Group?.items ?? []).filter((item) => item.name !== found?.cat3.name);

  if (!found) {
    return (
      <div className="mx-auto max-w-[1000px] px-6 py-16">
        <StatusPanel
          icon="🥬"
          title={"目录暂未收录：" + name}
          desc="请从首页的一级目录进入三级目录，或回首页浏览当季在售商品。"
          primary={{ href: "/", label: "返回首页" }}
          secondary={{ href: "/search", label: "去搜索" }}
        />
      </div>
    );
  }

  const baseItems = withQuota(productsByCat3(found.cat3.name, market));
  const sorted = sortProducts(baseItems, sortKey, order);
  // 硬性规则：受限商品一律排在未受限之后（规划 §7.1）
  const items = [...sorted.filter((p) => p.quotaState !== "LIMITED"), ...sorted.filter((p) => p.quotaState === "LIMITED")] as ProductData[];
  const selfPath = "/category/" + encodeURIComponent(found.cat3.name);
  const hrefFor = (extra: Record<string, string>) => {
    const params = new URLSearchParams();
    if (market === "rural") params.set("market", "rural");
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    const qs = params.toString();
    return selfPath + (qs ? "?" + qs : "");
  };
  const sortLinks = [
    { label: "默认排序", href: hrefFor({}), active: sortKey === "default" },
    { label: "产品力 ↓", href: hrefFor({ sort: "power" }), active: sortKey === "power" },
    { label: "距离 ↑", href: hrefFor({ sort: "distance" }), active: sortKey === "distance" },
    {
      label: "价格 " + (sortKey === "price" ? (order === "asc" ? "↑" : "↓") : "↕"),
      href: hrefFor({ sort: "price", order: sortKey === "price" && order === "asc" ? "desc" : "asc" }),
      active: sortKey === "price",
    },
    { label: "联盟扶持", href: hrefFor({ sort: "support" }), active: sortKey === "support", title: "只做接口不做逻辑：当前不影响排序" },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-6">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#767C85]">
        <Link href="/" className="hover:text-[#2F7D4F]">首页</Link>
        <span>/</span>
        <span>{found.cat1.name}</span>
        <span>/</span>
        <span>{found.cat2.name}</span>
        <span>/</span>
        <span className="text-[#23272E]">{found.cat3.name}</span>
      </div>
      <div className="relative mb-3 overflow-hidden rounded-2xl bg-[#F3F8F4] px-6 py-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{ backgroundImage: "radial-gradient(circle at 90% 10%, rgba(47,125,79,0.14) 0, rgba(255,255,255,0) 45%), repeating-linear-gradient(135deg, rgba(47,125,79,0.05) 0 2px, transparent 2px 24px)" }}
        />
        <div className="relative flex flex-wrap items-center gap-4">
          <ProductArt id={found.cat3.name} name={found.cat3.name} cat3={found.cat3.name} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <h1 className="text-[30px] font-semibold leading-tight text-[#23272E]">{found.cat3.name}</h1>
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] text-[#2F7D4F]">{marketLabel(market)}</span>
            </div>
            <div className="mt-1 text-xs text-[#5F6672]">
              共 {items.length} 件在售商品 · 默认按「当季优先 + 产品力」排序 · {found.cat1.name} / {found.cat2.name}
            </div>
          </div>
          <Link href={"/search?q=" + encodeURIComponent(found.cat3.name) + "&market=" + market} className="hidden rounded-lg border border-[#2F7D4F]/30 bg-white px-3 py-1.5 text-xs text-[#2F7D4F] transition hover:border-[#2F7D4F] sm:block">
            搜索同义词 ›
          </Link>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <SortBar
            links={sortLinks}
            note={sortKey === "support" ? "联盟扶持：接口已预留，当前不改变排序" : sortKey === "default" ? "默认：当季优先 + 商品默认分（五因子）" : "已切换排序，时令分组不再生效"}
            explainHref="/legal/rules#metrics"
          />
          {items.length === 0 ? (
            <div className="eco-card py-16 text-center">
              <p className="text-sm text-[#5F6672]">「{found.cat3.name}」在{marketLabel(market)}暂无供给。</p>
              <Link
                href={"/category/" + encodeURIComponent(found.cat3.name) + (market === "eco" ? "?market=rural" : "?market=eco")}
                className="eco-btn eco-btn-primary mt-4"
              >
                切换到{market === "eco" ? "农家市场" : "生态市场"}查看
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {siblings.length > 0 ? (
                <div className="eco-card mt-4 p-4">
                  <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[18px] font-semibold text-[#23272E]">同目录推荐</h2>
                  <div className="flex flex-wrap gap-2">
                    {siblings.map((item) => (
                      <Link
                        key={item.name}
                        href={"/category/" + encodeURIComponent(item.name) + (market === "rural" ? "?market=rural" : "")}
                        className="rounded-full border border-[#e5dfd2] bg-white px-3 py-1.5 text-sm text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F]"
                      >
                        {item.name}
                        <span className={"ml-1.5 text-xs " + ((counts[item.name] ?? 0) > 0 ? "text-[#2F7D4F]" : "text-[#7a746a]")}>
                          {counts[item.name] ?? 0} 件
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="relative mt-4 overflow-hidden rounded-xl bg-[#2F7D4F] px-6 py-5 text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-25"
                  style={{ backgroundImage: "radial-gradient(circle at 85% 20%, rgba(255,255,255,0.6) 0, rgba(255,255,255,0) 45%), repeating-linear-gradient(135deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 22px)" }}
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-[36%] opacity-25">
                  <FarmBannerArt hue={130} className="h-full w-full" />
                </div>
                <div className="relative flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold">想按周吃当季菜？</div>
                    <div className="mt-1 text-sm text-white/80">CSA 份额农园每周配送，先付费后种菜；持认证农场专供。</div>
                  </div>
                  <Link href="/csa" className="eco-btn bg-white text-[#2F7D4F] hover:bg-[#EAF3EE]">逛逛份额农园</Link>
                </div>
              </div>
            </>
          )}
        </div>
        <aside className="w-[240px] shrink-0">
          <div className="eco-card p-3">
            <h2 className="mb-2 text-sm font-semibold text-[#23272E]">附近相关的农场（{market === "eco" ? "生态" : "农家"}）</h2>
            <div className="space-y-2">
              {farms.map((farm) => (
                <FarmCard key={farm.id} farm={farm} compact />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
