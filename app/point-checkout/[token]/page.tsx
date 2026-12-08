import Link from "next/link";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "稻米收银台",
  description: "乡建DAO 稻米积分支付（模拟收银台）。",
};

export const dynamic = "force-dynamic";

export default async function PointCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await ensureFresh();
  const { token } = await params;
  const { error } = await searchParams;
  const db = readDb();
  const intent = db.mock.intents.find((i) => i.token === token);
  const appBase = process.env.APP_BASE_URL || "http://127.0.0.1:3000";
  const returnUrl = process.env.RICE_RETURN_URL || appBase + "/rice/return";

  if (!intent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1220] px-4">
        <div className="w-full max-w-md overflow-hidden rounded-2xl bg-[#111a24] p-8 text-white shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
          <div className="mb-2 text-xs text-white/45">XJDAO 模拟收银台</div>
          <h1 className="text-xl font-semibold">支付单不存在</h1>
          <p className="mt-2 text-sm text-white/55">该收银台链接无效或已失效。</p>
          <Link href={appBase} className="mt-5 inline-block rounded-xl bg-[#2F7D4F] px-4 py-2 text-sm">返回生态联盟</Link>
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b1220] px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "radial-gradient(circle at 20% 10%, rgba(47,125,79,0.28) 0, rgba(11,18,32,0) 45%), radial-gradient(circle at 85% 90%, rgba(224,138,46,0.16) 0, rgba(11,18,32,0) 40%)" }}
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#101923]/95 text-white shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3EE]/15 text-sm font-semibold text-[#7bd3a1]">稻</span>
            <div className="leading-tight">
              <div className="text-sm font-semibold">XJDAO 模拟收银台</div>
              <div className="text-[10px] text-white/40">乡建DAO · 稻米积分支付</div>
            </div>
          </div>
          <span className="rounded-full bg-[#E08A2E]/20 px-2 py-0.5 text-[10px] text-[#f3c98b]">模拟环境</span>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2F7D4F] to-[#7fa568] text-xs font-semibold">
              {(mockUser?.name ?? sub).slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm">{mockUser?.name ?? sub}</div>
              <div className="text-[11px] text-white/45">账号 {mockUser?.handle ?? sub}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-white/45">当前余额</div>
              <div className="text-sm font-medium text-[#7bd3a1]">{balance} 稻米</div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#16241d] to-[#0f1720] px-4 py-5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/45">收款方</span>
              <span className="text-white/80">梨阳生态农园（演示）</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-white/45">订单号</span>
              <span className="break-all font-mono text-[11px] text-white/70">{intent.id}</span>
            </div>
            <div className="mt-4 text-[11px] text-white/45">应付稻米</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[40px] font-semibold leading-none text-[#7bd3a1]">{intent.amount}</span>
              <span className="text-sm text-white/55">稻米</span>
            </div>
            <div className="mt-1 text-[11px] text-white/40">1 元 = 10 稻米 · 稻米为乡建DAO 积分，非货币</div>
          </div>

          {error === "insufficient" ? (
            <div className="mt-4 rounded-lg border border-[#7f2f2f] bg-[#3a1b1b] px-3 py-2 text-xs text-[#ffb4b4]">余额不足，去领稻米后再支付。</div>
          ) : null}
          {expired ? <div className="mt-4 rounded-lg border border-[#6b5322] bg-[#3a3018] px-3 py-2 text-xs text-[#ffd28a]">该支付单已过期，请返回应用重新发起支付。</div> : null}
          {intent.status === "succeeded" ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#1d5a3a] bg-[#12331f] px-3 py-2 text-xs text-[#9be3bb]">
              <span className="text-base">✓</span>
              <span>已支付成功，交易流水号：{intent.transactionId}</span>
            </div>
          ) : null}

          {!expired && intent.status === "pending" ? (
            <form action={"/api/mock/point-checkout/" + token} method="post" className="mt-5">
              <button
                type="submit"
                disabled={balance < amount}
                className="w-full rounded-xl bg-gradient-to-r from-[#2F7D4F] to-[#3f9a63] py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(47,125,79,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {balance < amount ? "余额不足" : "确认支付 " + intent.amount + " 稻米"}
              </button>
            </form>
          ) : null}

          {!expired && intent.status === "pending" && balance < amount ? (
            <form action="/mock-xjdao/faucet" method="post" className="mt-2">
              <input type="hidden" name="sub" value={mockUser?.sub ?? "aaron"} />
              <input type="hidden" name="redirect" value={"/point-checkout/" + token} />
              <button type="submit" className="w-full rounded-xl border border-[#7bd3a1]/50 py-2.5 text-xs text-[#7bd3a1] transition hover:bg-[#7bd3a1]/10">去领 100 稻米</button>
            </form>
          ) : null}

          <div className="mt-4 flex items-center justify-between text-xs text-white/45">
            <Link href={appBase + "/me"} className="hover:text-white">取消并返回应用</Link>
            <a href={intent.status === "succeeded" ? backUrl : appBase + "/me"} className="hover:text-white">返回应用 →</a>
          </div>
          <div className="mt-3 break-all text-[10px] text-white/20">token: {token}</div>
        </div>
      </div>
    </div>
  );
}
