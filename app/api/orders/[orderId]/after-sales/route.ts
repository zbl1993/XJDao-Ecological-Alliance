import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { newId } from "@/lib/util";
import type { AfterSalesRequest } from "@/lib/types";
import { appendNotification } from "@/lib/notifications";
import { appendOrderEvent } from "@/lib/order-events";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ orderId: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const { orderId } = await ctx.params;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  const order = db.orders.find((o) => o.id === orderId);
  if (!user || !order || order.userId !== user.id) {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "订单不存在" } }, { status: 404 });
  }
  if (order.status !== "paid") {
    return NextResponse.json({ ok: false, error: { code: "not_paid", message: "仅已支付订单可申请售后" } }, { status: 422 });
  }
  const body = (await req.json().catch(() => null)) as { reason?: string } | null;
  const reason = String(body?.reason || "").trim();
  if (reason.length < 5) {
    return NextResponse.json({ ok: false, error: { code: "reason_required", message: "请填写至少 5 个字的售后原因" } }, { status: 422 });
  }
  const existing = db.afterSales.find((r) => r.orderId === orderId && r.status === "pending");
  if (existing) {
    return NextResponse.json({ ok: false, error: { code: "already_pending", message: "该订单已有处理中的售后申请" } }, { status: 409 });
  }
  const createdAt = Date.now();
  const record: AfterSalesRequest = {
    id: newId("as_"),
    orderId,
    sub: user.sub,
    reason: reason.slice(0, 300),
    status: "pending",
    createdAt,
    history: [{ status: "pending", at: createdAt, actorSub: user.sub }],
  };
  await mutate((d) => {
    d.afterSales.push(record);
    appendNotification(d, {
      userId: user.id,
      sub: user.sub,
      type: "aftersales",
      title: "售后申请已提交",
      body: "订单 " + orderId + " 的售后申请已进入处理中，联盟将在 48 小时内审核。原因：" + record.reason,
      orderId,
      createdAt: record.createdAt,
    });
    appendOrderEvent(d, { orderId, type: "after_sales_submitted", at: record.createdAt, actorSub: user.sub, meta: { reason: record.reason } });
  });
  return NextResponse.json({ ok: true, data: { id: record.id, status: "pending" } });
}
