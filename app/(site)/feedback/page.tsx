import Link from "next/link";
import FeedbackForm from "@/components/FeedbackForm";
import { currentUser } from "@/lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "反馈",
  description: "提交商品、物流、售后问题或功能建议。",
};

export const dynamic = "force-dynamic";

const STEPS = [
  { title: "提交反馈", desc: "选择类型并描述问题，可留联系方式" },
  { title: "进入工单", desc: "真实环境会生成工单并分配客服" },
  { title: "处理与答复", desc: "15 个工作日内答复，售后类 48 小时内审核" },
  { title: "回访与改进", desc: "处理结果回访，纳入联盟服务质量指标" },
];

export default async function FeedbackPage() {
  const auth = await currentUser();
  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <div className="mb-4">
        <h1 className="text-[32px] font-semibold text-[#23272E]">反馈</h1>
        <p className="mt-1 text-sm text-[#5F6672]">
          可反馈商品、物流、售后问题或功能建议。当前账号：
          <span className="ml-1 font-medium text-[#2F7D4F]">{auth ? auth.user.handle : "未登录（仍可提交演示反馈）"}</span>
        </p>
      </div>

      <div className="grid grid-cols-[1fr_300px] gap-4">
        <div>
          <FeedbackForm />
        </div>
        <div className="space-y-3">
          <div className="eco-card p-4">
            <h2 className="mb-3 border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">处理流程</h2>
            <ol className="space-y-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF3EE] text-[11px] font-semibold text-[#2F7D4F]">{index + 1}</span>
                  <div>
                    <div className="text-sm text-[#23272E]">{step.title}</div>
                    <div className="mt-0.5 text-[11px] leading-5 text-[#7a746a]">{step.desc}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="eco-card p-4">
            <div className="text-sm font-semibold text-[#23272E]">需要人工处理？</div>
            <p className="mt-1 text-xs leading-6 text-[#5F6672]">先看看常见问题，或直接联系联盟客服。演示环境不产生真实工单。</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/support" className="eco-btn eco-btn-ghost !py-1.5 text-xs">联盟客服</Link>
              <Link href="/messages" className="eco-btn eco-btn-ghost !py-1.5 text-xs">我的消息</Link>
              <Link href="/legal/trade" className="eco-btn eco-btn-ghost !py-1.5 text-xs">交易规则</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
