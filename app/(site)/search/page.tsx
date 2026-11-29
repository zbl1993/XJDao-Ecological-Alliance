import Link from "next/link";
import FarmCard from "@/components/FarmCard";
import ProductCard from "@/components/ProductCard";
import { marketLabel, resolveMarket } from "@/lib/market";
import { searchWithOtherMarket } from "@/lib/search";
import { withQuota } from "@/lib/quota";

export const dynamic = "force-dynamic";

const HOT = ["番茄", "菠菜", "苹果", "土豆", "香菇"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; market?: string }>;
}) {
  const sp = await searchParams;
  const market = await resolveMarket(sp);
  const q = (sp.q ?? "").trim();
  const result = q ? searchWithOtherMarket(q, market) : null;
  if (result) {
    result.current.products = withQuota(result.current.products);
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-6">
      <div className="mb-4">
        <h1 className="text-[32px] font-semibold text-[#23272E]">搜索</h1>
        <p className="mt-1 text-xs text-[#767C85]">
          当前市场：{marketLabel(market)} · 搜索范围：商品名 / 三级目录 / 店铺名 · 支持别名容错（如「番茄」可搜到西红柿）
        </p>
      </div>

      <form action="/search" className="mb-4 flex max-w-[720px] items-center gap-2">
        <input type="hidden" name="market" value={market} />
        <input name="q" defaultValue={q} placeholder="Search here...（如 番茄 / 菠菜 / 苹果）" className="eco-input flex-1" />
        <button type="submit" className="eco-btn eco-btn-primary">搜索</button>
      </form>

      {!q ? (
        <div className="eco-card p-6">
          <div className="mb-2 text-sm font-semibold text-[#23272E]">试试这些搜索词</div>
          <div className="flex flex-wrap gap-2">
            {HOT.map((word) => (
              <Link key={word} href={"/search?q=" + encodeURIComponent(word) + "&market=" + market} className="rounded-full border border-[#d8d2c6] px-3 py-1 text-sm text-[#5F6672] hover:border-[#2F7D4F] hover:text-[#2F7D4F]">
                {word}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {result && result.terms.length > 0 ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#767C85]">
          <span>关键词：<b className="text-[#23272E]">{q}</b></span>
          {result.terms.length > 1 ? <span>扩展词：{result.terms.slice(1).join("、")}</span> : null}
          <span>本市场命中 {result.current.total} 条</span>
          {result.otherCount > 0 ? (
            <Link
              href={"/search?q=" + encodeURIComponent(q) + "&market=" + result.otherMarket}
              className="ml-auto rounded border border-[#8C6A48] px-2 py-0.5 text-[#8C6A48] hover:bg-[#f7efe3]"
            >
              另一市场（{marketLabel(result.otherMarket)}）命中 {result.otherCount} 条 ›
            </Link>
          ) : null}
        </div>
      ) : null}

      {result && result.current.total === 0 ? (
        <div className="eco-card px-6 py-14 text-center">
          <p className="text-sm text-[#5F6672]">「{q}」在{marketLabel(market)}暂无结果。</p>
          {result.otherCount > 0 ? (
            <Link href={"/search?q=" + encodeURIComponent(q) + "&market=" + result.otherMarket} className="eco-btn eco-btn-primary mt-4">
              去{marketLabel(result.otherMarket)}查看 {result.otherCount} 条结果
            </Link>
          ) : (
            <p className="mt-2 text-xs text-[#767C85]">可以换个关键词，或回首页按目录浏览。</p>
          )}
        </div>
      ) : null}

      {result && result.current.total > 0 ? (
        <div className="space-y-4">
          {result.current.products.length > 0 ? (
            <section className="eco-card p-4">
              <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">商品（{result.current.products.length}）</h2>
              <div className="grid grid-cols-4 gap-3">
                {result.current.products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          ) : null}

          {result.current.farms.length > 0 ? (
            <section className="eco-card p-4">
              <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">店铺（{result.current.farms.length}）</h2>
              <div className="grid grid-cols-3 gap-3">
                {result.current.farms.map((f) => (
                  <FarmCard key={f.id} farm={f} compact />
                ))}
              </div>
            </section>
          ) : null}

          {result.current.categories.length > 0 ? (
            <section className="eco-card p-4">
              <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">目录（{result.current.categories.length}）</h2>
              <div className="flex flex-wrap gap-2">
                {result.current.categories.map((c) => (
                  <Link
                    key={c.name}
                    href={"/category/" + encodeURIComponent(c.name) + (market === "rural" ? "?market=rural" : "")}
                    className="rounded border border-[#d8d2c6] px-3 py-1.5 text-sm text-[#23272E] hover:border-[#2F7D4F] hover:text-[#2F7D4F]"
                  >
                    {c.cat1} / {c.cat2} / <b>{c.name}</b>
                    <span className={"ml-1 text-xs " + (c.count > 0 ? "text-[#2F7D4F]" : "text-[#767C85]")}>
                      {c.count > 0 ? "在售 " + c.count : "已售空"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
