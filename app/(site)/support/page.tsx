import Link from "next/link";

export default function SupportPage() {
  const faqs = [
    { q: "生态市场与农家市场有什么区别？", a: "生态市场的农场持有有效的联盟参与式认证或国家认可认证；农家市场为未经认证的持照农家自产商品，展示「农家自产·未经认证」角标，两者检索边界互不重叠。" },
    { q: "稻米是什么？1 元等于多少稻米？", a: "稻米是乡建DAO 积分资产，本站按 1 元 = 10 稻米折算用于抵扣；稻米不是法定货币，演示环境不涉及真实资金。" },
    { q: "生鲜商品可以七天无理由退货吗？", a: "生鲜不适用七天无理由退货；腐烂、破损、缺斤少两可在签收后 48 小时内提交售后，平台审核后处理。" },
    { q: "CSA 份额如何配送与退款？", a: "份额按周期配送，具体日期以配送日历为准；未配送期数可按比例退款，已发生成本在份额协议中写明。" },
  ];
  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <h1 className="text-[32px] font-semibold text-[#23272E]">联盟客服</h1>
      <p className="mt-1 text-sm text-[#5F6672]">常见问题与反馈入口。演示环境为模拟交互，不产生真实工单。</p>
      <div className="mt-4 space-y-2">
        {faqs.map((f) => (
          <details key={f.q} className="eco-card p-4">
            <summary className="cursor-pointer text-sm font-medium text-[#23272E]">{f.q}</summary>
            <p className="mt-2 text-sm leading-6 text-[#5F6672]">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="eco-card mt-4 p-4">
        <h2 className="mb-2 text-sm font-semibold">联系与投诉</h2>
        <p className="text-sm text-[#5F6672]">客服邮箱：support@eco-alliance.demo（演示） · 服务时间：工作日 9:00–18:00。</p>
        <div className="mt-3 flex gap-2">
          <Link href="/feedback" className="eco-btn eco-btn-primary !py-1.5 text-xs">提交反馈</Link>
          <Link href="/legal/trade" className="eco-btn eco-btn-ghost !py-1.5 text-xs">查看交易规则</Link>
        </div>
      </div>
    </div>
  );
}
