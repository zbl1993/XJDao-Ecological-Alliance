import Link from "next/link";
import AppHeader from "@/components/AppHeader";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FBF8F2]">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-[800px] flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <div className="relative mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#EAF3EE] to-[#d8e8dc]">
          <span className="text-[52px]">🌾</span>
          <span className="absolute -right-1 -top-1 rounded-full bg-[#E08A2E] px-2 py-0.5 text-[11px] font-medium text-white">404</span>
        </div>
        <h1 className="text-3xl font-semibold text-[#23272E]">这块地还没种上东西</h1>
        <p className="mt-2 max-w-[460px] text-sm leading-6 text-[#5F6672]">
          页面暂未实现或地址有误（演示环境不做 404 白页，未实现页给占位提示）。
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="eco-btn eco-btn-primary">返回首页</Link>
          <Link href="/search" className="eco-btn eco-btn-ghost">去搜索</Link>
          <Link href="/me" className="eco-btn eco-btn-ghost">我的</Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs">
          {[
            { href: "/csa", label: "CSA 份额农园" },
            { href: "/legal/rules", label: "社区与商户规范" },
            { href: "/support", label: "联盟客服" },
            { href: "/mock-xjdao/feed", label: "乡建DAO 帖子流" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full border border-[#e5dfd2] bg-white px-3 py-1 text-[#5F6672] transition hover:border-[#2F7D4F] hover:text-[#2F7D4F]">
              {item.label}
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
