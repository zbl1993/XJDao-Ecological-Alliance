import Link from "next/link";
import { readDb } from "@/lib/db";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PointCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const { error } = await searchParams;
  const db = readDb();
  const intent = db.mock.intents.find((i) => i.token === token);
  const appBase = process.env.APP_BASE_URL || "http://127.0.0.1:3000";
  const returnUrl = process.env.RICE_RETURN_URL || appBase + "/rice/return";

  if (!intent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171b20] px-4">
        <div className="w-full max-w-md rounded-xl bg-[#242a31] p-6 text-white">
          <div className="mb-2 text-xs text-white/50">XJDAO 模拟收银台</div>
          <h1 className="text-xl font-semibold">支付单不存在</h1>
          <p className="mt-2 text-sm text-white/60">该收银台链接无效或已失效。</p>
          <Link href={appBase} className="mt-5 inline-block rounded bg-[#2F7D4F] px-4 py-2 text-sm">返回生态联盟</Link>
        </div>
      </div>
    );
  }

  const session = await currentSession();
  const payer = session?.userId ? db.users.find((u) => u.id === session.userId) : null;
  const sub = payer?.sub ?? db.mock.users[0]?.sub ?? "aaron";
  const mockUser = db.mock.users.find((u) => u.sub === sub) ?? db.mock.users[0];
  const wallet = db.mock.wallets.find((w) => w.sub === mockUser?.sub);
  const balance = wallet?.balance ?? 0;
  const amount = Number(intent.amount);
  const expired = intent.status === "expired" || (intent.status === "pending" && intent.expiresAt < Date.now());
  const backUrl = returnUrl + "?rice_order_id=" + encodeURIComponent(intent.id);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171b20] px-4 py-10">
      <div className="w-full max-w-md rounded-xl bg-[#242a31] p-6 text-white shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs text-white/50">XJDAO 模拟收银台</span>
          <span className="rounded bg-[#E08A2E] px-2 py-0.5 text-[11px] text-white">模拟环境 · 非真实站点</span>
        </div>

        <div className="rounded-lg bg-[#1b2026] p-4">
          <div className="text-xs text-white/50">收款方</div>
          <div className="mt-0.5 text-sm">梨阳生态农园（演示）</div>
          <div className="mt-3 text-xs text-white/50">订单号</div>
          <div className="mt-0.5 break-all font-mono text-xs">{intent.id}</div>
          <div className="mt-3 text-xs text-white/50">应付稻米</div>
          <div className="mt-0.5 text-[34px] font-semibold leading-none text-[#7bd3a1]">{intent.amount} <span className="text-base font-normal text-white/60">稻米</span></div>
          <div className="mt-2 flex justify-between text-xs text-white/60">
            <span>当前余额：{balance} 稻米</span>
            <span>账号：{mockUser?.name ?? sub}</span>
          </div>
        </div>

        {error === "insufficient" ? (
          <div className="mt-4 rounded bg-[#5a2323] px-3 py-2 text-xs text-[#ffb4b4]">余额不足，去领稻米后再支付。</div>
        ) : null}
        {expired ? <div className="mt-4 rounded bg-[#4a3a1d] px-3 py-2 text-xs text-[#ffd28a]">该支付单已过期，请返回应用重新发起支付。</div> : null}
        {intent.status === "succeeded" ? (
          <div className="mt-4 rounded bg-[#1d4a32] px-3 py-2 text-xs text-[#9be3bb]">已支付成功，交易流水号：{intent.transactionId}</div>
        ) : null}

        {!expired && intent.status === "pending" ? (
          <form action={"/api/mock/point-checkout/" + token} method="post" className="mt-5">
            <button type="submit" disabled={balance < amount} className="w-full rounded bg-[#2F7D4F] py-3 text-sm font-medium text-white disabled:opacity-40">
              {balance < amount ? "余额不足" : "确认支付 " + intent.amount + " 稻米"}
            </button>
          </form>
        ) : null}

        {!expired && intent.status === "pending" && balance < amount ? (
          <form action="/mock-xjdao/faucet" method="post" className="mt-2">
            <input type="hidden" name="sub" value={mockUser?.sub ?? "aaron"} />
            <input type="hidden" name="redirect" value={"/point-checkout/" + token} />
            <button type="submit" className="w-full rounded border border-[#7bd3a1] py-2 text-xs text-[#7bd3a1]">去领 100 稻米</button>
          </form>
        ) : null}

        <div className="mt-4 flex items-center justify-between text-xs text-white/50">
          <Link href={appBase + "/me"} className="hover:text-white">取消并返回应用</Link>
          <a href={intent.status === "succeeded" ? backUrl : appBase + "/me"} className="hover:text-white">
            返回应用
          </a>
        </div>
        <div className="mt-3 break-all text-[10px] text-white/30">token: {token}</div>
      </div>
    </div>
  );
}
