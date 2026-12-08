import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { amountRiceFor } from "@/lib/orders";
import { assertCheckoutUrl, createIntent } from "@/lib/rice";
import { currentSession } from "@/lib/session";
import { newId } from "@/lib/util";

export const dynamic = "force-dynamic";

/** 过期/未支付订单重新发起支付：生成新的 externalOrderId + 新支付单，沿用同一订单 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ orderId: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const { orderId } = await ctx.params;
  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order || order.userId !== session.userId) {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "订单不存在" } }, { status: 404 });
  }
  if (order.status === "paid") {
    return NextResponse.json({ ok: false, error: { code: "already_paid", message: "订单已支付" } }, { status: 409 });
  }

  const attemptNo = db.paymentAttempts.filter((a) => a.orderId === orderId).length + 1;
  const externalOrderId = "eco-" + orderId + "-" + attemptNo;
  const amountRice = amountRiceFor(order.amountCents);
  if (!/^\d+$/.test(amountRice) || Number(amountRice) <= 0) {
    return NextResponse.json({ ok: false, error: { code: "amount_too_small", message: "金额过小" } }, { status: 422 });
  }
  const attemptId = newId("att_");
  const now = Date.now();

  await mutate((d) => {
    d.paymentAttempts.push({
      id: attemptId,
      orderId,
      externalOrderId,
      ricePaymentId: null,
      pointId: null,
      amountRice,
      status: "pending",
      transactionId: null,
      expiresAt: now + 30 * 60 * 1000,
      createdAt: now,
    });
    const o = d.orders.find((x) => x.id === orderId);
    if (o && o.status === "expired") o.status = "unpaid";
  });

  let intent;
  try {
    intent = await createIntent(externalOrderId, amountRice);
  } catch (e) {
    await mutate((d) => {
      const a = d.paymentAttempts.find((x) => x.id === attemptId);
      if (a) a.status = "failed";
    });
    return NextResponse.json(
      { ok: false, error: { code: "rice_create_failed", message: e instanceof Error ? e.message : String(e) } },
      { status: 502 },
    );
  }
  let checkoutUrl: string;
  try {
    checkoutUrl = assertCheckoutUrl(String(intent.checkout_url || ""));
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: { code: "bad_checkout_url", message: e instanceof Error ? e.message : String(e) } },
      { status: 502 },
    );
  }
  const expiresAt = intent.expires_at ? new Date(intent.expires_at).getTime() : now + 30 * 60 * 1000;
  await mutate((d) => {
    const a = d.paymentAttempts.find((x) => x.id === attemptId);
    if (a) {
      a.ricePaymentId = intent.id;
      a.pointId = intent.point_id;
      a.amountRice = String(intent.amount);
      if (Number.isFinite(expiresAt)) a.expiresAt = expiresAt;
    }
    const o = d.orders.find((x) => x.id === orderId);
    if (o) o.ricePaymentId = intent.id;
  });

  return NextResponse.json({ ok: true, data: { orderId, redirectUrl: checkoutUrl, externalOrderId, amountRice } });
}
