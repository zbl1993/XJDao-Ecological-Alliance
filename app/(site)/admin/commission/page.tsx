import Link from "next/link";
import { AdminEmpty, AdminHeader } from "@/components/AdminHeader";
import { isAdminSub } from "@/lib/admin";
import { commissionRows, commissionTotals, currentMonthKey, findSettlement, listSettlements } from "@/lib/commission";
import CommissionSnapshotButton from "@/components/CommissionSnapshotButton";
import { readDb, ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import type { Metadata } from "next";
import StatusPanel from "@/components/StatusPanel";

export const metadata: Metadata = {
  title: "佣金台账",
  description: "按月结算法币段服务费并导出 CSV。",
};

export const dynamic = "force-dynamic";

function yuan(cents: number): string {
  return (cents / 100).toFixed(2);
}

export default async function AdminCommissionPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <StatusPanel
          icon="📊"
          title="佣金台账"
          desc="请先用联盟运营账号（演示：李思 / lisi）登录，按月查看服务费并导出 CSV。"
          primary={{ href: "/api/auth/start?next=%2Fadmin%2Fcommission", label: "乡建DAO 登录" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  if (!isAdminSub(auth.user.sub)) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <StatusPanel
          icon="🔒"
          title="无台账权限"
          desc="当前账号不是联盟运营账号。演示可用 lisi 登录后查看佣金台账。"
          tone="amber"
          primary={{ href: "/me", label: "返回我的" }}
          secondary={{ href: "/", label: "返回首页" }}
        />
      </div>
    );
  }
  const sp = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? "") ? (sp.month as string) : currentMonthKey();
  const db = readDb();
  const rows = commissionRows(db.orders, month);
  const totals = commissionTotals(rows);
  const settlement = findSettlement(month);
  const settlements = listSettlements().slice(0, 6);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <AdminHeader
        title="佣金台账 · 月结"
        subtitle="法币段 3% 服务费、稻米段 0%；佣金基数不含运费。按订单 × 农场拆行，可与订单逐行核对后导出 CSV。"
        active="commission"
        operator={auth.user.handle}
      >
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <form action="/admin/commission" className="flex items-center gap-2">
            <input type="month" name="month" defaultValue={month} className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white [color-scheme:dark]" />
            <button type="submit" className="rounded-lg bg-white/15 px-3 py-1.5 text-xs text-white transition hover:bg-white/25">查询</button>
          </form>
          <a href={"/api/admin/commission/export?month=" + encodeURIComponent(month)} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#2F7D4F] transition hover:bg-[#EAF3EE]">
            导出 CSV（{month}）
          </a>
        </div>
      </AdminHeader>

      <div className="eco-card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="text-sm font-semibold text-[#23272E]">月结快照</div>
          {settlement ? (
            <div className="mt-1 text-xs leading-6 text-[#5F6672]">
              已生成：{new Date(settlement.generatedAt).toLocaleString("zh-CN")}
              {settlement.generatedBy ? " · 操作人 " + settlement.generatedBy : ""}
              <span className="mx-2 text-[#e5dfd2]">|</span>
              {settlement.totals.rows} 行 · 佣金 ¥{yuan(settlement.totals.commissionCents)}
              <span className="mx-2 text-[#e5dfd2]">|</span>
              导出 {settlement.exportCount ?? 0} 次{settlement.exportedAt ? " · 最近 " + new Date(settlement.exportedAt).toLocaleString("zh-CN") : ""}
            </div>
          ) : (
            <div className="mt-1 text-xs leading-6 text-[#5F6672]">尚未生成快照；导出 CSV 会自动生成并记录导出时间。可先预览实时台账，再生成快照对账。</div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CommissionSnapshotButton month={month} hasSnapshot={Boolean(settlement)} />
          <a href={"/api/admin/commission/export?month=" + encodeURIComponent(month)} className="rounded-lg bg-[#2F7D4F] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#266742]">
            导出快照 CSV（{month}）
          </a>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-5 gap-3">
        {[
          { label: "结算行数", value: String(totals.rows) },
          { label: "商品金额", value: "¥" + yuan(totals.goodsCents) },
          { label: "法币基数", value: "¥" + yuan(totals.fiatBaseCents) },
          { label: "稻米基数（免佣）", value: "¥" + yuan(totals.riceBaseCents) },
          { label: "佣金合计（3%）", value: "¥" + yuan(totals.commissionCents) },
        ].map((card) => (
          <div key={card.label} className="eco-card p-3">
            <div className="text-xs text-[#767C85]">{card.label}</div>
            <div className="mt-1 text-lg font-semibold text-[#2F7D4F]">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="eco-card overflow-hidden">
        <div className="grid grid-cols-[1.4fr_1fr_1fr_70px_90px_70px_80px_90px_70px] gap-2 border-b border-[#f0ece2] px-4 py-2 text-xs text-[#767C85]">
          <span>订单号 / 时间</span>
          <span>农场</span>
          <span className="text-right">商品金额</span>
          <span>渠道</span>
          <span className="text-right">佣金基数</span>
          <span className="text-right">佣金率</span>
          <span className="text-right">佣金</span>
          <span className="text-right">运费分摊</span>
          <span>履约</span>
        </div>
        {rows.length === 0 ? (
          <div className="p-4">
            <AdminEmpty
              icon="📊"
              title="该月暂无已支付订单"
              desc="换个月份查询，或先在 3001 演示下单（稻米/法币支付）后回到本页，即可看到按农场拆分的佣金行。"
            />
          </div>
        ) : (
          rows.map((r) => (
            <div key={r.orderId + r.farmId} className="grid grid-cols-[1.4fr_1fr_1fr_70px_90px_70px_80px_90px_70px] items-center gap-2 border-b border-[#f5f0e6] px-4 py-2 text-xs last:border-b-0">
              <div>
                <div className="font-mono text-[#23272E]">{r.orderId}</div>
                <div className="text-[#767C85]">{new Date(r.paidAt).toLocaleString("zh-CN")}</div>
              </div>
              <span>{r.farmName}</span>
              <span className="text-right">¥{yuan(r.goodsCents)}</span>
              <span className={r.channel === "fiat" ? "text-[#8C6A48]" : "text-[#2F7D4F]"}>{r.channel === "fiat" ? "法币" : "稻米"}</span>
              <span className="text-right">¥{yuan(r.baseCents)}</span>
              <span className="text-right">{(r.rate * 100).toFixed(0)}%</span>
              <span className="text-right font-medium text-[#2F7D4F]">¥{yuan(r.commissionCents)}</span>
              <span className="text-right">¥{yuan(r.shippingFeeCents)}</span>
              <span>{r.status === "shipped" ? "已发货" : r.status === "delivered" ? "已签收" : "待发货"}</span>
            </div>
          ))
        )}
      </div>

      {settlements.length > 0 ? (
        <div className="eco-card mt-4 p-4">
          <div className="mb-2 text-sm font-semibold text-[#23272E]">最近月结快照</div>
          <div className="grid grid-cols-2 gap-2">
            {settlements.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#f0ece2] px-3 py-2 text-xs text-[#5F6672]">
                <span className="font-mono text-[#23272E]">{s.month}</span>
                <span>{s.totals.rows} 行</span>
                <span>佣金 ¥{yuan(s.totals.commissionCents)}</span>
                <span className="text-[#7a746a]">{new Date(s.generatedAt).toLocaleDateString("zh-CN")}</span>
                <span className="ml-auto rounded-full bg-[#FBF8F2] px-2 py-0.5 text-[#8C6A48]">导出 {s.exportCount ?? 0} 次</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="eco-card mt-4 p-4 text-xs leading-6 text-[#5F6672]">
        <div className="mb-1 text-sm font-semibold text-[#23272E]">结算口径</div>
        <div>· 佣金 = 商品金额（不含运费）× 渠道费率；法币段 3%，稻米段 0%（稻米为积分资产，非平台收入）。</div>
        <div>· 同一订单按农场拆分行，运费按商品金额比例分摊到各行，仅用于对账展示，不计佣金。</div>
        <div>· 月结导出 CSV 与订单可逐行核对：订单号、农场、渠道、商品金额、佣金基数、佣金率、佣金。</div>
        <div>· 真实环境由渠道分账或月结，需商户号与发票资质；演示环境仅为台账模拟。</div>
      </div>
    </div>
  );
}
