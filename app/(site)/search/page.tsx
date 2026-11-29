import Link from "next/link";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return (
    <div className="mx-auto max-w-[1000px] px-6 py-16">
      <h1 className="text-[32px] font-semibold text-[#23272E]">全局搜索</h1>
      <p className="mt-2 text-sm text-[#5F6672]">
        搜索词：<span className="rounded bg-[#EAF3EE] px-2 py-0.5 text-[#2F7D4F]">{q || "（空）"}</span>
      </p>
      <div className="eco-card mt-6 p-6 text-sm leading-7 text-[#5F6672]">
        <p>演示环境暂未开放全局搜索结果页（夜间施工指南 §1 将 P6 搜索降级为静态占位）。</p>
        <p className="mt-2">可以直接按下面路径体验三条演示：</p>
        <ul className="mt-3 list-disc pl-6">
          <li>
            <Link href={"/category/" + encodeURIComponent("西红柿")} className="text-[#2F7D4F] hover:underline">首页 → 蔬菜菌菇 → 西红柿</Link>
            （商品列表）
          </li>
          <li>
            <Link href="/csa" className="text-[#2F7D4F] hover:underline">CSA 份额农园</Link>
          </li>
          <li>
            <Link href="/me" className="text-[#2F7D4F] hover:underline">我的页面</Link>
            （登录 / 自检面板）
          </li>
        </ul>
      </div>
      <Link href="/" className="eco-btn eco-btn-primary mt-6">返回首页</Link>
    </div>
  );
}
