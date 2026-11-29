import Link from "next/link";
import FarmCard from "@/components/FarmCard";
import ProductCard from "@/components/ProductCard";
import SortBar from "@/components/SortBar";
import { findCat3, nearbyFarms, productsByCat3, sortProductsSeasonalFirst, toFarmData } from "@/lib/catalog";
import { marketLabel, resolveMarket } from "@/lib/market";
import type { ProductData } from "@/components/types";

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
  searchParams: Promise<{ market?: string }>;
}) {
  const { cat3 } = await params;
  const market = await resolveMarket(await searchParams);
  const name = safeDecode(cat3);
  const found = findCat3(name);
  const farms = nearbyFarms(5, market).map(toFarmData);

  if (!found) {
    return (
      <div className="mx-auto max-w-[1000px] px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold text-[#23272E]">目录暂未收录：{name}</h1>
        <p className="mt-2 text-sm text-[#5F6672]">请从首页的一级目录进入三级目录，或回首页浏览。</p>
        <Link href="/" className="eco-btn eco-btn-primary mt-6">返回首页</Link>
      </div>
    );
  }

  const items = sortProductsSeasonalFirst(productsByCat3(found.cat3.name, market)) as ProductData[];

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
      <div className="mb-2 flex items-end gap-3">
        <h1 className="text-[32px] font-semibold text-[#23272E]">{found.cat3.name}</h1>
        <span className="pb-1 text-xs text-[#767C85]">共 {items.length} 件在售商品 · 当前市场：{marketLabel(market)} · 默认按「当季优先 + 产品力」排序</span>
      </div>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <SortBar note="排序条仅默认排序可用（演示版）" explainHref="/legal/rules#metrics" />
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
            <div className="grid grid-cols-4 gap-4">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
        <aside className="w-[240px] shrink-0">
          <div className="eco-card p-3">
            <h2 className="mb-2 text-sm font-semibold text-[#23272E]">附近相关的生态农场</h2>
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
