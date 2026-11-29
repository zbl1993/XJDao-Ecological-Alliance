import Link from "next/link";
import FeedbackForm from "@/components/FeedbackForm";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const auth = await currentUser();
  return (
    <div className="mx-auto max-w-[800px] px-6 py-6">
      <h1 className="text-[32px] font-semibold text-[#23272E]">反馈</h1>
      <p className="mt-1 text-sm text-[#5F6672]">
        可反馈商品、物流、售后问题或功能建议。当前账号：{auth ? auth.user.handle : "未登录（仍可提交演示反馈）"}。
      </p>
      <div className="mt-4">
        <FeedbackForm />
      </div>
      <div className="mt-4 text-xs text-[#767C85]">
        需要人工处理？可前往 <Link href="/support" className="text-[#2F7D4F] hover:underline">联盟客服</Link> 查看常见问题。
      </div>
    </div>
  );
}
