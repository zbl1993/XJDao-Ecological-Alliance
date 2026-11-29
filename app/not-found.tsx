import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[800px] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-semibold text-[#23272E]">页面开发中</h1>
      <p className="mt-2 text-sm text-[#5F6672]">该页面暂未实现（演示环境不做 404 白页，未实现页给占位提示）。</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="eco-btn eco-btn-primary">返回首页</Link>
        <Link href="/me" className="eco-btn eco-btn-ghost">我的</Link>
      </div>
    </div>
  );
}
