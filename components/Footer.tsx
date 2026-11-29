import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-[#ece6da] bg-white/60">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-6 py-6 text-xs text-[#5F6672]">
        <div className="flex flex-wrap items-center gap-3">
          <span>© 2026 生态联盟</span>
          <span className="text-[#d8d2c6]">|</span>
          <span>开源声明：本站代码以开源方式接受社区监督</span>
          <span className="text-[#d8d2c6]">|</span>
          <Link href="/mock-xjdao/feed" className="text-[#2F7D4F] hover:underline">
            乡建DAO 入口
          </Link>
          <span className="text-[#d8d2c6]">|</span>
          <span>演示环境标识</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/legal/terms" className="hover:text-[#2F7D4F]">用户协议</Link>
          <span className="text-[#d8d2c6]">|</span>
          <Link href="/legal/privacy" className="hover:text-[#2F7D4F]">隐私政策</Link>
          <span className="text-[#d8d2c6]">|</span>
          <Link href="/legal/trade" className="hover:text-[#2F7D4F]">交易规则</Link>
          <span className="text-[#d8d2c6]">|</span>
          <Link href="/legal/rules" className="hover:text-[#2F7D4F]">社区与商户规范</Link>
          <span className="text-[#d8d2c6]">|</span>
          <Link href="/about" className="hover:text-[#2F7D4F]">关于联盟</Link>
          <span className="text-[#d8d2c6]">|</span>
          <Link href="/messages" className="hover:text-[#2F7D4F]">消息</Link>
          <Link href="/support" className="hover:text-[#2F7D4F]">联盟客服</Link>
          <Link href="/feedback" className="hover:text-[#2F7D4F]">反馈</Link>
        </div>
        <div>演示环境 · 数据均为模拟 · 稻米为乡建DAO 积分</div>
      </div>
    </footer>
  );
}
