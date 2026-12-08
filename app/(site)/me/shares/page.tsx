import Link from "next/link";
import { readDb, ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { shareDeliveryPeriods, sharesOfFarm, getFarm } from "@/lib/catalog";
import { SHARES } from "@/seed/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "我的 CSA 份额",
  description: "查看已购买的份额与配送计划。",
};

export const dynamic = "force-dynamic";

const OWNER_SHARES: Record<string, string[]> = { aaron: ["s1"], lisi: ["s3"] };

export default async function MySharesPage() {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">我的CSA份额</h1>
          <p className="mt-2 text-sm text-[#5F6672]">查看已购份额、配送周期与剩余配送次数需要先登录。</p>
          <a href="/api/auth/start?next=%2Fme%2Fshares" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
          <Link href="/me" className="eco-btn eco-btn-ghost ml-2 mt-6">返回我的</Link>
        </div>
      </div>
    );
  }
  const db = readDb();
  const shareOrders = db.orders.filter((o) => o.userId === auth.user.id && o.items.some((i) => i.kind === "share"));
  const purchasedIds = shareOrders
    .filter((o) => o.status === "paid")
    .flatMap((o) => o.items.filter((i) => i.kind === "share").map((i) => i.productId));
  const ids = Array.from(new Set([...(OWNER_SHARES[auth.user.sub] ?? []), ...purchasedIds]));
  const mine = ids.map((id) => SHARES.find((s) => s.id === id)).filter(Boolean);

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">我的CSA份额</h1>
          <p className="mt-1 text-sm text-[#5F6672]">一期为只读列表（种子数据）：农场 / 份额类型 / 配送周期 / 剩余配送次数。续费、转赠与配送日历二期开放。</p>
        </div>
        <div className="flex gap-2">
          <Link href="/csa" className="eco-btn eco-btn-ghost !py-1.5 text-xs">查看份额农园</Link>
          <Link href="/me" className="eco-btn eco-btn-ghost !py-1.5 text-xs">返回我的</Link>
        </div>
      </div>

      {mine.length === 0 ? (
        <div className="eco-card px-6 py-14 text-center">
          <p className="text-sm text-[#5F6672]">当前账号名下暂无份额。演示账号可去 CSA 份额农园选购。</p>
          <Link href="/csa" className="eco-btn eco-btn-primary mt-4">去份额农园</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {mine.map((share) => {
            if (!share) return null;
            const farm = getFarm(share.farmId);
            const periods = shareDeliveryPeriods(share.id);
            const remaining = periods.filter((p) => p.status === "upcoming").length;
            return (
              <div key={share.id} className="eco-card p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[#23272E]">{share.name}</h2>
                  <span className="rounded bg-[#EAF3EE] px-2 py-0.5 text-xs text-[#2F7D4F]">使用中</span>
                </div>
                <div className="mt-1 text-sm text-[#5F6672]">
                  {farm ? <Link href={"/shop/" + farm.id} className="text-[#2F7D4F] hover:underline">{farm.name}</Link> : "未知农场"}
                  · {farm?.city}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded bg-[#FBF8F2] px-2 py-1.5"><div className="text-[#767C85]">配送周期</div><div className="mt-0.5 text-[#23272E]">{share.periodLabel}</div></div>
                  <div className="rounded bg-[#FBF8F2] px-2 py-1.5"><div className="text-[#767C85]">剩余配送</div><div className="mt-0.5 text-[#23272E]">{remaining} 次</div></div>
                  <div className="rounded bg-[#FBF8F2] px-2 py-1.5"><div className="text-[#767C85]">本期起</div><div className="mt-0.5 text-[#23272E]">{periods[0]?.date ?? "-"}</div></div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link href={"/shares/" + share.id} className="eco-btn eco-btn-ghost !py-1 text-xs">份额详情</Link>
                  <Link href={"/shares/" + share.id} className="eco-btn eco-btn-ghost !py-1 text-xs">配送日历</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="eco-card mt-4 p-4">
        <h2 className="mb-2 text-sm font-semibold text-[#23272E]">包含份额的订单</h2>
        {shareOrders.length === 0 ? (
          <div className="text-xs text-[#767C85]">暂无份额订单</div>
        ) : (
          <div className="space-y-2">
            {shareOrders.map((o) => (
              <Link key={o.id} href={"/order/" + o.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#f0ece2] px-3 py-2 text-xs hover:border-[#2F7D4F]">
                <span className="font-mono">{o.id}</span>
                <span>¥{((o.totalCents ?? o.amountCents) / 100).toFixed(2)}</span>
                <span className={o.status === "paid" ? "text-[#2F7D4F]" : "text-[#E08A2E]"}>{o.status === "paid" ? "已支付" : o.status === "expired" ? "已过期" : "待支付"}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
