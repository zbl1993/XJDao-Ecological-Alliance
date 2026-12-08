import Link from "next/link";
import { ensureFresh } from "@/lib/db";
import FeedbackForm from "@/components/FeedbackForm";
import { currentUser } from "@/lib/session";
import { FEEDBACK_STATUS_LABEL, FEEDBACK_TYPE_LABEL, listMyTickets } from "@/lib/feedback";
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
  await ensureFresh();
  const auth = await currentUser();
  const tickets = auth ? listMyTickets(auth.user.id) : [];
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
            <p className="mt-1 text-xs leading-6 text-[#5F6672]">先看看常见问题，或直接联系联盟客服。演示环境工单只保存在本地数据文件。</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/support" className="eco-btn eco-btn-ghost !py-1.5 text-xs">联盟客服</Link>
              <Link href="/messages" className="eco-btn eco-btn-ghost !py-1.5 text-xs">我的消息</Link>
              <Link href="/legal/trade" className="eco-btn eco-btn-ghost !py-1.5 text-xs">交易规则</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="eco-card mt-4 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">我的反馈工单（{tickets.length}）</h2>
          <span className="text-[11px] text-[#7a746a]">feedbackTickets 结构：待处理 → 处理中 → 已回复 / 已关闭</span>
        </div>
        {!auth ? (
          <div className="rounded-lg bg-[#FBF8F2] px-3 py-6 text-center text-xs text-[#767C85]">
            登录后可查看自己提交的工单；未登录也可提交，工单不绑定账号。
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-lg bg-[#FBF8F2] px-3 py-6 text-center text-xs text-[#767C85]">还没有反馈工单，提交第一条后会出现在这里。</div>
        ) : (
          <div className="space-y-2">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-xl border border-[#f0ece2] px-3.5 py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[#23272E]">{t.id}</span>
                  <span className="rounded-full bg-[#FBF8F2] px-2 py-0.5 text-[#8C6A48]">{FEEDBACK_TYPE_LABEL[t.type]}</span>
                  <span className={
                    "rounded-full px-2 py-0.5 " +
                    (t.status === "pending" ? "bg-[#fdf3e5] text-[#E08A2E]" : t.status === "in_progress" ? "bg-[#EAF3EE] text-[#2F7D4F]" : t.status === "resolved" ? "bg-[#EAF3EE] text-[#2F7D4F]" : "bg-[#EFEBE0] text-[#7a746a]")
                  }>
                    {FEEDBACK_STATUS_LABEL[t.status]}
                  </span>
                  <span className="ml-auto text-[#7a746a]">{new Date(t.createdAt).toLocaleString("zh-CN")}</span>
                </div>
                <p className="mt-1 text-sm leading-6 text-[#5F6672]">{t.content}</p>
                {t.orderId ? <div className="mt-0.5 text-[11px] text-[#7a746a]">关联订单：{t.orderId}</div> : null}
                {t.replies.length > 0 ? (
                  <div className="mt-2 space-y-1 border-t border-[#f5f0e6] pt-2">
                    {t.replies.map((r, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2 text-[11px] text-[#5F6672]">
                        <span className="text-[#7a746a]">{new Date(r.at).toLocaleString("zh-CN")}</span>
                        {r.actorSub ? <span>客服 {r.actorSub}</span> : null}
                        <span>{r.content}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
