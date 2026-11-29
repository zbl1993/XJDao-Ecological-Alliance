export default function MockLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eef2f6]">
      <div className="flex items-center justify-between bg-[#111827] px-6 py-2 text-xs text-white">
        <span>XJDAO 模拟环境 · 仅用于演示，非真实站点</span>
        <span className="text-white/50">mock-xjdao</span>
      </div>
      <div className="mx-auto max-w-[900px] px-6 py-8">{children}</div>
    </div>
  );
}
