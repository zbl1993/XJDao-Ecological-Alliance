import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { reconcileOrder } from "@/lib/fulfill";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: Promise<{ orderId: string }> }) {
  const session = await currentSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const { orderId } = await ctx.params;
  const initial = readDb();
  const order0 = initial.orders.find((o) => o.id === orderId);
  if (!order0 || order0.userId !== session.userId) {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "订单不存在" } }, { status: 404 });
  }

  const reconciled = await reconcileOrder(orderId);
  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "订单不存在" } }, { status: 404 });
  }
  const attempt = db.paymentAttempts
    .filter((a) => a.orderId === orderId)
    .sort((a, b) => b.createdAt - a.createdAt)[0];
  const deliveryCount = db.deliveries.filter((d) => d.orderId === orderId).length;
  const checks = reconciled.checks ?? order.lastVerification?.checks ?? null;

  return NextResponse.json({
    ok: true,
    data: {
      order,
      status: order.status,
      transactionId: order.transactionId,
      amountCents: order.amountCents,
      amountRice: attempt?.amountRice ?? null,
      riceAmount: attempt?.amountRice ?? null,
      deliveryCount,
      checks,
      verifyOk: Boolean(reconciled.ok),
      verifyStatus: reconciled.status,
      lastVerification: order.lastVerification ?? null,
      attempt: attempt ?? null,
      mode: process.env.XJDAO_MODE === "real" ? "real" : "mock",
    },
  });
}
