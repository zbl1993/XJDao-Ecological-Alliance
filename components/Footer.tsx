import Link from "next/link";
import BrandMark from "@/components/BrandMark";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-[#ece6da] bg-white">
      <div className="mx-auto max-w-[1600px] px-6 py-8">
        <div className="flex flex-wrap gap-x-16 gap-y-8">
          <div className="min-w-[260px] max-w-[360px]">
            {/* 商标：图标在上、标语在下 */}
            <div className="flex flex-col items-start gap-1.5">
              <BrandMark className="h-10 w-10" />
              <span className="text-[9.5px] leading-none tracking-[0.04em] text-[#A8630F]">守护边界，共同成长</span>
            </div>
            <p className="mt-3 text-xs leading-6 text-[#767C85]">生态联盟让独立生态农场以组织的方式获得传播、交易与技术能力。</p>
            <p className="mt-2 text-[11px] text-[#7a746a]">演示环境 · 数据均为模拟 · 稻米为乡建DAO 积分</p>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-[#23272E]">了解联盟</div>
            <div className="space-y-1.5 text-xs text-[#5F6672]">
              <Link href="/about" className="block hover:text-[#2F7D4F]">关于联盟</Link>
              <Link href="/legal/rules" className="block hover:text-[#2F7D4F]">社区与商户规范</Link>
              <Link href="/legal/rules#metrics" className="block hover:text-[#2F7D4F]">指标说明（五因子）</Link>
              <Link href="/csa" className="block hover:text-[#2F7D4F]">CSA 份额农园</Link>
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-[#23272E]">规则与协议</div>
            <div className="space-y-1.5 text-xs text-[#5F6672]">
              <Link href="/legal/terms" className="block hover:text-[#2F7D4F]">用户协议</Link>
              <Link href="/legal/privacy" className="block hover:text-[#2F7D4F]">隐私政策</Link>
              <Link href="/legal/trade" className="block hover:text-[#2F7D4F]">交易规则</Link>
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-[#23272E]">服务与反馈</div>
            <div className="space-y-1.5 text-xs text-[#5F6672]">
              <Link href="/messages" className="block hover:text-[#2F7D4F]">消息</Link>
              <Link href="/support" className="block hover:text-[#2F7D4F]">联盟客服</Link>
              <Link href="/feedback" className="block hover:text-[#2F7D4F]">反馈</Link>
              <Link href="/mock-xjdao/feed" className="block hover:text-[#2F7D4F]">乡建DAO 入口</Link>
            </div>
          </div>
        </div>

        <div className="eco-divider my-6" />
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7a746a]">
          <span>© 2026 生态联盟 · 开源声明：本站代码以开源方式接受社区监督</span>
          <span>演示环境标识 · 数据均为模拟 · 稻米为乡建DAO 积分</span>
        </div>
      </div>
    </footer>
  );
}
