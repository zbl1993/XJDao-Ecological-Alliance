"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type MeOrder = {
  id: string;
  status: string;
  amountCents: number;
  createdAt: number;
  paidAt: number | null;
  transactionId: string | null;
  deliveryCount: number;
  lastVerification: { ok: boolean; checks: Record<string, boolean>; at: number } | null;
};

type MeData = {
  handle: string;
  sub: string;
  displayName: string;
  loginChannel: string;
  scopes: string[];
  tokenExpiresAt: number | null;
  mode: string;
  orders: MeOrder[];
};

const CHECK_LABELS: [string, string][] = [
  ["id", "支付单 ID"],
  ["external", "外部订单号"],
  ["point", "积分 ID"],
  ["amount", "金额"],
  ["status", "支付状态"],
];

function fmtTime(ts: number | null): string {
  if (!ts) return "-";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
}

function errorText(code: string | null): string | null {
  if (!code) return null;
  if (code === "denied") return "你拒绝了授权。站点不会建立匿名会话，因此仍处于未登录状态。";
  if (code === "state") return "授权状态 state 校验失败（一次性、5 分钟内有效），请重新登录。";
  if (code === "code_used") return "授权码已使用或已过期，请重新登录。";
  if (code === "userinfo") return "获取乡建DAO 身份失败，请重新登录。";
  return "登录未完成：" + code + "，请重试。";
}

function MeContent() {
  const sp = useSearchParams();
  const authError = sp.get("auth_error");
  const payError = sp.get("pay_error");
  const [me, setMe] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notLoggedIn, setNotLoggedIn] = useState(false);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then(async (r) => {
        if (r.ok) {
          const j = await r.json();
          setMe(j?.data ?? null);
        } else {
          setNotLoggedIn(true);
        }
      })
      .catch(() => setNotLoggedIn(true))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  if (loading) {
    return <div className="mx-auto max-w-[1000px] px-6 py-16 text-center text-sm text-[#767C85]">加载中…</div>;
  }

  if (notLoggedIn || !me) {
    return (
      <div className="mx-auto max-w-[800px] px-6 py-12">
        <div className="eco-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#23272E]">我的</h1>
          <p className="mt-2 text-sm text-[#5F6672]">当前未登录。登录后这里会显示 handle、sub、授权 scope 与自检面板。</p>
          {authError ? (
            <div className="mt-4 rounded bg-[#fdecea] px-4 py-3 text-left text-sm text-[#c0392b]">{errorText(authError)}</div>
          ) : null}
          {payError ? (
            <div className="mt-4 rounded bg-[#fdf3e5] px-4 py-3 text-left text-sm text-[#8C6A48]">
              {payError === "missing" ? "回跳参数缺失，未找到支付单。" : "未找到对应的支付单，请重新下单。"}
            </div>
          ) : null}
          <a href="/api/auth/start?next=%2Fme" className="eco-btn eco-btn-primary mt-6">乡建DAO 登录</a>
          <Link href="/" className="eco-btn eco-btn-ghost ml-2 mt-6">返回首页</Link>
        </div>
      </div>
    );
  }

  const latestOrder = me.orders[0] ?? null;
  const latestChecks = latestOrder?.lastVerification?.checks ?? null;

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#23272E]">我的</h1>
          <p className="mt-1 text-sm text-[#5F6672]">身份来自乡建DAO，站点只保存服务端会话与令牌，不下发浏览器。</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/me/cert" className="eco-btn eco-btn-ghost">我的农场资质</Link>
          <Link href="/admin/cert" className="eco-btn eco-btn-ghost">资质审核台（演示）</Link>
          <Link href="/admin/orders" className="eco-btn eco-btn-ghost">发货台（演示）</Link>
          <Link href="/admin/commission" className="eco-btn eco-btn-ghost">佣金台账（演示）</Link>
          <Link href="/admin/after-sales" className="eco-btn eco-btn-ghost">售后台（演示）</Link>
          <button type="button" onClick={logout} className="eco-btn eco-btn-ghost">退出登录</button>
        </div>
      </div>

      {authError ? (
        <div className="mb-4 rounded bg-[#fdecea] px-4 py-3 text-sm text-[#c0392b]">{errorText(authError)}</div>
      ) : null}
      {payError ? (
        <div className="mb-4 rounded bg-[#fdf3e5] px-4 py-3 text-sm text-[#8C6A48]">支付回跳未找到对应支付单。</div>
      ) : null}

      <div className="grid grid-cols-2 gap-4">
        <div className="eco-card p-4">
          <h2 className="mb-3 text-sm font-semibold">身份信息</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[#767C85]">handle</span><span className="font-mono text-[#23272E]">{me.handle}</span></div>
            <div className="flex justify-between"><span className="text-[#767C85]">sub</span><span className="font-mono text-[#23272E]">{me.sub}</span></div>
            <div className="flex justify-between"><span className="text-[#767C85]">登录方式</span><span>{me.loginChannel}</span></div>
            <div className="flex justify-between gap-4"><span className="text-[#767C85]">授权 scope</span><span className="text-right font-mono text-xs">{me.scopes.join(" ") || "-"}</span></div>
            <div className="flex justify-between"><span className="text-[#767C85]">令牌过期时间</span><span className="text-xs">{fmtTime(me.tokenExpiresAt)}</span></div>
          </div>
        </div>

        <div className="eco-card p-4">
          <h2 className="mb-3 text-sm font-semibold">开发自检面板</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[#767C85]">运行模式</span><span className="rounded bg-[#EAF3EE] px-2 py-0.5 text-xs text-[#2F7D4F]">{me.mode}</span></div>
            <div className="flex justify-between"><span className="text-[#767C85]">token 过期</span><span className="text-xs">{fmtTime(me.tokenExpiresAt)}</span></div>
            <div className="flex justify-between"><span className="text-[#767C85]">最近订单</span><span className="font-mono text-xs">{latestOrder?.id ?? "暂无"}</span></div>
            <div className="flex justify-between"><span className="text-[#767C85]">交付次数</span><span>{latestOrder?.deliveryCount ?? 0}</span></div>
            <div>
              <div className="mb-1 text-xs text-[#767C85]">最近一次查单五项核验</div>
              <div className="grid grid-cols-5 gap-1">
                {CHECK_LABELS.map(([key, label]) => {
                  const ok = latestChecks ? Boolean(latestChecks[key]) : null;
                  return (
                    <div key={key} className={"rounded border px-1 py-1 text-center text-[10px] leading-3 " + (ok ? "border-[#2F7D4F] bg-[#EAF3EE] text-[#2F7D4F]" : "border-[#e5dfd2] bg-[#FBF8F2] text-[#767C85]")}>
                      <div className="text-sm leading-4">{ok ? "✓" : ok === false ? "✕" : "·"}</div>
                      {label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="eco-card mt-4 p-4">
        <h2 className="mb-2 text-sm font-semibold">最近订单</h2>
        {me.orders.length === 0 ? (
          <div className="py-6 text-center text-sm text-[#767C85]">
            还没有订单。<Link href="/" className="text-[#2F7D4F] hover:underline">去首页逛一逛</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {me.orders.map((o) => (
              <Link key={o.id} href={"/order/" + o.id} className="flex items-center justify-between rounded border border-[#f0ece2] px-3 py-2 text-sm hover:border-[#2F7D4F]">
                <span className="font-mono text-xs">{o.id}</span>
                <span className="text-xs text-[#767C85]">¥{(o.amountCents / 100).toFixed(2)}</span>
                <span className={"rounded px-2 py-0.5 text-xs " + (o.status === "paid" ? "bg-[#EAF3EE] text-[#2F7D4F]" : o.status === "expired" ? "bg-[#f7efe3] text-[#8C6A48]" : "bg-[#fdf3e5] text-[#E08A2E]")}>
                  {o.status === "paid" ? "已支付" : o.status === "expired" ? "已过期" : "待支付"}
                </span>
                <span className="text-xs text-[#767C85]">交付 {o.deliveryCount} 次</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1000px] px-6 py-16 text-center text-sm text-[#767C85]">加载中…</div>}>
      <MeContent />
    </Suspense>
  );
}
