import Link from "next/link";
import { ensureFresh } from "@/lib/db";
import FarmBannerArt from "@/components/FarmBannerArt";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import SortBar from "@/components/SortBar";
import StatusPanel from "@/components/StatusPanel";
import { CATEGORIES, findCat3, nearbyFarms, productCounts, productsByCat3, sortProducts, toFarmData, type SortKey } from "@/lib/catalog";
import { marketLabel, resolveMarket } from "@/lib/market";
import { withQuota } from "@/lib/quota";
import { LIMITED_MESSAGE } from "@/seed/quota";
import type { ProductData } from "@/components/types";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

function safeDecode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ cat3: string }> }): Promise<Metadata> {
  const { cat3 } = await params;
  return { title: safeDecode(cat3), description: "三级目录商品列表：按当季与产品力排序。" };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ cat3: string }>;
  searchParams: Promise<{ market?: string; sort?: string; order?: string }>;
}) {
  await ensureFresh();
  const { cat3 } = await params;
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const sortKey = (["default", "power", "distance", "price", "support"].includes(sp.sort ?? "") ? sp.sort : "default") as SortKey;
  const order = sp.order === "desc" ? "desc" : "asc";
  const name = safeDecode(cat3);
  const found = findCat3(name);
  const farms = nearbyFarms(6, market).map(toFarmData);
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
  const limitedCount = items.filter((p) => p.quotaState === "LIMITED").length;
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
    { label: "距离 ↑", href: hrefFor({ sort: "distance" }), active: sortKey === "distance", title: "按演示定位（云南·大理）计算距离" },
    {
      label: "价格 " + (sortKey === "price" ? (order === "asc" ? "↑" : "↓") : "↕"),
      href: hrefFor({ sort: "price", order: sortKey === "price" && order === "asc" ? "desc" : "asc" }),
      active: sortKey === "price",
    },
    { label: "联盟扶持", href: hrefFor({ sort: "support" }), active: sortKey === "support", title: "只做接口不做逻辑：当前不影响排序" },
  ];
  const sortNote =
    sortKey === "support"
      ? "联盟扶持：接口已预留，当前不改变排序"
      : sortKey === "default"
        ? "默认：当季优先 + 商品默认分（五因子）"
        : "已切换排序，时令分组不再生效" + (limitedCount > 0 ? " · 受限商品已后移" : "");

  return (
    <div className="mx-auto max-w-[1600px] px-6 py-4 pr-[92px]">
      <nav aria-label="面包屑" className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#767C85]">
        <Link href="/" className="hover:text-[#2F7D4F]">首页</Link>
        <span aria-hidden="true">/</span>
        <Link href="/" className="hover:text-[#2F7D4F]">{found.cat1.name}</Link>
        <span aria-hidden="true">/</span>
        <span>{found.cat2.name}</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#23272E]">{found.cat3.name}</span>
        <Link href="/" className="ml-auto rounded-full border border-[#e5dfd2] bg-white px-2.5 py-1 text-[#5F6672] transition hover:border-[#2F7D4F]/40 hover:text-[#2F7D4F]">
          ← 返回联盟主页
        </Link>
      </nav>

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
              {found.cat3.seasonMonths.includes(new Date().getMonth() + 1) ? (
                <span className="rounded-full bg-[#EAF3EE] px-2 py-0.5 text-[11px] text-[#2F7D4F]">当季</span>
              ) : (
                <span className="rounded-full bg-[#f7efe3] px-2 py-0.5 text-[11px] text-[#8C6A48]">反季</span>
              )}
            </div>
            <div className="mt-1 text-xs text-[#5F6672]">
              共 {items.length} 件在售商品 · 默认按「当季优先 + 产品力」排序 · {found.cat1.name} / {found.cat2.name}
              {found.cat3.seasonMonths.length > 0 ? " · 时令 " + found.cat3.seasonMonths.join("/") + " 月" : ""}
            </div>
          </div>
          <Link href={"/search?q=" + encodeURIComponent(found.cat3.name) + "&market=" + market} className="hidden rounded-lg border border-[#2F7D4F]/30 bg-white px-3 py-1.5 text-xs text-[#2F7D4F] transition hover:border-[#2F7D4F] sm:block">
            搜索同义词 ›
          </Link>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <SortBar links={sortLinks} note={sortNote} explainHref="/legal/rules#metrics" />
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
              {limitedCount > 0 ? (
                <p className="mt-2 text-[11px] text-[#8a8378]">
                  灰度商品已达联盟约定销售量，已排在未受限商品之后：{LIMITED_MESSAGE}
                </p>
              ) : null}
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

        <aside className="w-[240px] shrink-0 space-y-4 min-[1440px]:w-[267px]">
          <div className="eco-card p-3">
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">
                附近相关的{market === "eco" ? "生态农场" : "农家农场"}
              </h2>
            </div>
            <div className="mb-2 flex items-center justify-between text-[10.5px] text-[#767C85]">
              <span>📍 云南·大理（演示定位）</span>
              <span>按距离 ↑</span>
            </div>
            <ol className="space-y-1">
              {farms.map((farm) => (
                <li key={farm.id}>
                  <Link
                    href={"/shop/" + farm.id}
                    className="group flex items-center gap-2 rounded-lg px-1.5 py-2 transition hover:bg-[#FBF8F2]"
                    title={farm.name + " · 距离 " + farm.distanceKm + " km · 好评 " + farm.rating.toFixed(1)}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, hsl(" + farm.hue + " 38% 42%), hsl(" + ((farm.hue + 30) % 360) + " 40% 30%))" }}
                      aria-hidden="true"
                    >
                      {farm.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1">
                        <span className="truncate text-[12.5px] font-semibold text-[#23272E] group-hover:text-[#2F7D4F]">{farm.name}</span>
                        {farm.acceptsRice ? <span className="shrink-0 rounded bg-[#2F7D4F] px-1 text-[9px] leading-4 text-white">稻米</span> : null}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[#767C85]">
                        <span>{farm.distanceKm} km</span>
                        <span className="text-[#E08A2E]">★ {farm.rating.toFixed(1)}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-[#b7b0a4] transition group-hover:translate-x-0.5 group-hover:text-[#2F7D4F]">›</span>
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mt-2 border-t border-[#f2ede3] pt-2 text-[11px] leading-5 text-[#767C85]">
              按与当前位置的距离由近到远排列；点击进入农场店铺。
            </p>
          </div>

          <div className="eco-card p-3 text-[11px] leading-5 text-[#5F6672]">
            <div className="mb-1.5 text-sm font-semibold text-[#23272E]">同类商品的限额</div>
            <p>同一三级目录下，每个农场都有销售上限（按投入规模与系统默认值取小）。达到上限的商品会置灰并排在后面。</p>
            <Link href="/legal/rules#metrics" className="mt-2 inline-block font-medium text-[#2F7D4F] hover:underline">查看指标与限额规则 ›</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
