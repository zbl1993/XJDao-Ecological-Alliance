import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "乡建DAO · 模拟环境", template: "%s · 乡建DAO" },
  description: "乡建DAO 模拟环境（非真实站点）：授权、稻米支付与帖子流验收。",
};

export default function MockLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eef2f6]">
      <div className="flex items-center justify-between bg-[#111827] px-6 py-2.5 text-xs text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/15 text-[11px] font-semibold">乡</span>
          <span className="text-white/80">乡建DAO 模拟环境 · 仅用于演示，非真实站点</span>
        </div>
        <span className="text-white/40">mock-xjdao</span>
      </div>
      <div
        className="min-h-[calc(100vh-41px)]"
        style={{ backgroundImage: "radial-gradient(circle at 15% 0%, rgba(47,125,79,0.10) 0, rgba(238,242,246,0) 42%), radial-gradient(circle at 90% 100%, rgba(224,138,46,0.07) 0, rgba(238,242,246,0) 40%)" }}
      >
        <div className="mx-auto max-w-[900px] px-6 py-8">{children}</div>
      </div>
    </div>
  );
}
