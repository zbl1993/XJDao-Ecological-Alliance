import Link from "next/link";
import { ensureFresh } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "联盟客服",
  description: "常见问题、售后与投诉建议。",
};

const FAQS = [
  { q: "生态市场与农家市场有什么区别？", a: "生态市场的农场持有有效的联盟参与式认证或国家认可认证；农家市场为未经认证的持照农家自产商品，展示「农家自产·未经认证」角标，两者检索边界互不重叠。", tag: "市场" },
  { q: "稻米是什么？1 元等于多少稻米？", a: "稻米是乡建DAO 积分资产，本站按 1 元 = 10 稻米折算用于抵扣；稻米不是法定货币，演示环境不涉及真实资金。", tag: "支付" },
  { q: "生鲜商品可以七天无理由退货吗？", a: "生鲜不适用七天无理由退货；腐烂、破损、缺斤少两可在签收后 48 小时内提交售后，平台审核后处理。", tag: "售后" },
  { q: "CSA 份额如何配送与退款？", a: "份额按周期配送，具体日期以配送日历为准；未配送期数可按比例退款，已发生成本在份额协议中写明。", tag: "份额" },
  { q: "为什么不同农场的商品价格差异较大？", a: "价格由农场自主定价，联盟只做公平治理：限制恶意低价倾销与无序扩张，不干预正常定价；排序权重与指标口径在《社区与商户规范》公示。", tag: "规则" },
  { q: "如何成为联盟农场？", a: "一期采用运营代录：提交主体资质与认证材料 → 联盟审核 → 开通店铺；商户后台与自助入驻二期开放。", tag: "入驻" },
];

const CHANNELS = [
  { icon: "💬", title: "在线客服", desc: "工作日 9:00–18:00", note: "演示环境为模拟对话" },
  { icon: "📮", title: "客服邮箱", desc: "support@eco-alliance.demo", note: "演示地址，不接收真实邮件" },
  { icon: "📞", title: "联盟服务热线", desc: "400-000-0000（演示）", note: "仅工作时间接听" },
];

export default async function SupportPage() {
  await ensureFresh();
  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2F7D4F] to-[#6f9a5f] px-7 py-8 text-white shadow-[0_14px_36px_rgba(35,60,40,0.18)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(circle at 85% 20%, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 42%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 22px)" }}
        />
        <div className="relative">
          <div className="text-xs tracking-widest text-white/70">联盟客服</div>
          <h1 className="mt-1 text-[30px] font-semibold">有问题，随时找我们</h1>
          <p className="mt-2 max-w-[560px] text-sm text-white/85">
            常见问题、售后与投诉建议都在这里。演示环境为模拟交互，不产生真实工单。
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/feedback" className="eco-btn bg-white text-[#2F7D4F] shadow-sm hover:bg-[#EAF3EE]">提交反馈</Link>
            <Link href="/legal/trade" className="eco-btn border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20">查看交易规则</Link>
            <Link href="/messages" className="eco-btn border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20">我的消息</Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {CHANNELS.map((c) => (
          <div key={c.title} className="eco-card p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3EE] text-lg">{c.icon}</span>
              <div>
                <div className="text-sm font-semibold text-[#23272E]">{c.title}</div>
                <div className="text-xs text-[#5F6672]">{c.desc}</div>
              </div>
            </div>
            <div className="mt-2 text-[11px] text-[#7a746a]">{c.note}</div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="border-l-[3px] border-[#2F7D4F] pl-2.5 text-[20px] font-semibold text-[#23272E]">常见问题</h2>
          <span className="text-xs text-[#7a746a]">点击展开答案</span>
        </div>
        <div className="space-y-2">
          {FAQS.map((f) => (
            <details key={f.q} className="group eco-card overflow-hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 transition hover:bg-[#FBFDF9]">
                <span className="rounded-full bg-[#EAF3EE] px-2 py-0.5 text-[11px] text-[#2F7D4F]">{f.tag}</span>
                <span className="flex-1 text-sm font-medium text-[#23272E]">{f.q}</span>
                <span className="text-lg text-[#8a8378] transition group-open:rotate-45">+</span>
              </summary>
              <div className="border-t border-[#f5f0e6] px-4 py-3 text-sm leading-7 text-[#5F6672]">{f.a}</div>
            </details>
          ))}
        </div>
      </div>

      <div className="eco-card mt-6 flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <div className="text-sm font-semibold text-[#23272E]">没有找到答案？</div>
          <div className="mt-0.5 text-xs text-[#767C85]">提交反馈或联系联盟客服，我们会在 15 个工作日内答复。</div>
        </div>
        <div className="flex gap-2">
          <Link href="/feedback" className="eco-btn eco-btn-primary !py-1.5 text-xs">提交反馈</Link>
          <Link href="/legal/rules" className="eco-btn eco-btn-ghost !py-1.5 text-xs">查看规范</Link>
        </div>
      </div>
    </div>
  );
}
