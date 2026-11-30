import Link from "next/link";
import BrandMark from "@/components/BrandMark";

export default function Footer() {
  return (
    <footer className="home-footer">
      <div className="home-footer-inner">
        <div className="home-footer-main">
          <div className="home-footer-brand">
            <div className="home-footer-mark-row">
              <BrandMark className="home-footer-mark" />
              <span className="home-footer-motto">守护边界，共同成长</span>
            </div>
            <p>生态联盟让独立生态农场以组织的方式获得传播、交易与技术能力。</p>
            <p className="home-footer-demo">演示环境 · 数据均为模拟 · 稻米为乡建DAO 积分</p>
          </div>

          <div className="home-footer-col">
            <h3>了解联盟</h3>
            <Link href="/about">关于联盟</Link>
            <Link href="/legal/rules">社区与商户规范</Link>
            <Link href="/legal/rules#metrics">指标说明（五因子）</Link>
            <Link href="/csa">CSA 份额农园</Link>
          </div>

          <div className="home-footer-col">
            <h3>规则与协议</h3>
            <Link href="/legal/terms">用户协议</Link>
            <Link href="/legal/privacy">隐私政策</Link>
            <Link href="/legal/trade">交易规则</Link>
          </div>

          <div className="home-footer-col">
            <h3>服务与反馈</h3>
            <Link href="/messages">消息</Link>
            <Link href="/support">联盟客服</Link>
            <Link href="/feedback">反馈</Link>
            <Link href="/mock-xjdao/feed">乡建DAO 入口</Link>
          </div>
        </div>

        <div className="home-footer-bottom">
          <span>© 2026 生态联盟 · 开源声明：本站代码以开源方式接受社区监督</span>
          <span>演示环境标识 · 数据均为模拟 · 稻米为乡建DAO 积分</span>
        </div>
      </div>
    </footer>
  );
}
