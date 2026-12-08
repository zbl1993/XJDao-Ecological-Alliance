import { NextRequest, NextResponse } from "next/server";
import { mutate, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { amountRiceFor, buildOrderItems } from "@/lib/orders";
import { quoteOrderItems } from "@/lib/shipping";
import { checkQuotaForOrder, recordQuotaUsage } from "@/lib/quota";
import { assertCheckoutUrl, createIntent } from "@/lib/rice";
import { newId } from "@/lib/util";
import { appendNotification } from "@/lib/notifications";
import { appendOrderEvent } from "@/lib/order-events";
import { DEMO_DELIVERY_ADDRESS, resolveAddress, toAddressSnapshot } from "@/lib/addresses";
import { recordDeliverySchedules } from "@/lib/delivery-schedule";
import { AGREEMENT_VERSION } from "@/lib/legal-content";
import { mode as xjdaoMode } from "@/lib/xjdao";
import crypto from "node:crypto";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as {
    items?: unknown;
    payWith?: string;
    agreed?: boolean;
    shareAgreed?: boolean;
    addressId?: string;
  } | null;
  if (!body) {
    return NextResponse.json({ ok: false, error: { code: "bad_request", message: "请求体不合法" } }, { status: 400 });
  }
  if (body.agreed !== true) {
    return NextResponse.json(
      { ok: false, error: { code: "agreement_required", message: "请先阅读并勾选同意《用户协议》《隐私政策》《交易规则》" } },
      { status: 422 },
    );
  }
  const payWith = body.payWith === "fiat" ? "fiat" : "rice";
  if (body.payWith && body.payWith !== "rice" && body.payWith !== "fiat") {
    return NextResponse.json({ ok: false, error: { code: "unsupported_channel", message: "仅支持稻米支付或法币通道（演示）" } }, { status: 422 });
  }
  if (payWith === "fiat" && xjdaoMode() !== "mock") {
    return NextResponse.json({ ok: false, error: { code: "fiat_unavailable", message: "法币通道未接入真实商户号，演示仅 mock 可用" } }, { status: 422 });
  }
  const built = buildOrderItems(body.items);
  if (!built.ok) {
    return NextResponse.json({ ok: false, error: { code: built.code, message: "商品或数量不合法" } }, { status: 422 });
  }
  const hasShare = built.items.some((item) => item.kind === "share");
  if (hasShare && body.shareAgreed !== true) {
    return NextResponse.json(
      { ok: false, error: { code: "share_agreement_required", message: "请先在份额详情页勾选并同意份额电子协议" } },
      { status: 422 },
    );
  }
  const quotaCheck = checkQuotaForOrder(built.items);
  if (!quotaCheck.ok) {
    return NextResponse.json({ ok: false, error: { code: "limited", message: quotaCheck.message } }, { status: 422 });
  }
  const quote = quoteOrderItems(built.items);
  const amountRice = amountRiceFor(quote.totalCents);
  if (!/^\d+$/.test(amountRice) || Number(amountRice) <= 0) {
    return NextResponse.json({ ok: false, error: { code: "amount_too_small", message: "金额过小" } }, { status: 422 });
  }

  const savedAddress = resolveAddress(session.userId, body.addressId || undefined);
  if (body.addressId && !savedAddress) {
    return NextResponse.json({ ok: false, error: { code: "address_not_found", message: "收货地址不存在，请重新选择" } }, { status: 422 });
  }
  const deliveryAddress = savedAddress ? toAddressSnapshot(savedAddress) : DEMO_DELIVERY_ADDRESS;
  const orderId = newId("ord_");
  const attemptId = newId("att_");
  const externalOrderId = (payWith === "fiat" ? "fiat-eco-" : "eco-") + orderId + "-1";
  const now = Date.now();

  if (payWith === "fiat") {
    const fiatTx = "fiat_" + crypto.randomBytes(8).toString("hex");
    await mutate((db) => {
      db.orders.push({
        id: orderId,
        userId: session.userId as string,
        items: built.items,
        amountCents: built.amountCents,
        goodsCents: quote.goodsCents,
        shippingFeeCents: quote.shippingFeeCents,
        totalCents: quote.totalCents,
        shipping: quote.lines,
        channel: "fiat",
        status: "paid",
        ricePaymentId: null,
        transactionId: fiatTx,
        fulfillmentStatus: "pending",
        fulfillment: { status: "pending" },
        createdAt: now,
        paidAt: now,
        deliveryAddress,
        agreementVersion: AGREEMENT_VERSION,
        agreementAcceptedAt: now,
        shareAgreementVersion: hasShare ? AGREEMENT_VERSION : undefined,
      });
      db.paymentAttempts.push({
        id: attemptId,
        orderId,
        externalOrderId,
        ricePaymentId: null,
        pointId: null,
        amountRice,
        status: "succeeded",
        transactionId: fiatTx,
        expiresAt: now,
        createdAt: now,
      });
      db.deliveries.push({
        id: "dlv_" + Math.random().toString(16).slice(2),
        orderId,
        attemptId,
        transactionId: fiatTx,
        at: now,
      });
      appendOrderEvent(db, { orderId, type: "created", at: now });
      appendOrderEvent(db, { orderId, type: "paid", at: now, meta: { channel: "fiat", transactionId: fiatTx } });
      recordQuotaUsage(db, built.items, now);
      recordDeliverySchedules(db, db.orders[db.orders.length - 1], now);
      const buyer = db.users.find((u) => u.id === session.userId);
      if (buyer) {
        appendNotification(db, {
          userId: buyer.id,
          sub: buyer.sub,
          type: "payment",
          title: "支付成功",
          body: "订单 " + orderId + " 已通过法币通道支付成功（演示 mock），农场将按承诺时效发货。",
          orderId,
          createdAt: now,
        });
      }
    });
    return NextResponse.json({
      ok: true,
      data: {
        orderId,
        channel: "fiat",
        paid: true,
        redirectUrl: null,
        amountCents: built.amountCents,
        goodsCents: quote.goodsCents,
        shippingFeeCents: quote.shippingFeeCents,
        totalCents: quote.totalCents,
        amountRice,
        note: "演示法币通道：立即标记已支付（真实环境需接入微信/支付宝商户号）",
      },
    });
  }

  await mutate((db) => {
    db.orders.push({
      id: orderId,
      userId: session.userId as string,
      items: built.items,
      amountCents: built.amountCents,
      goodsCents: quote.goodsCents,
      shippingFeeCents: quote.shippingFeeCents,
      totalCents: quote.totalCents,
      shipping: quote.lines,
      channel: "rice",
      status: "unpaid",
      ricePaymentId: null,
      transactionId: null,
      fulfillmentStatus: "pending",
      fulfillment: { status: "pending" },
      createdAt: now,
      deliveryAddress,
      agreementVersion: AGREEMENT_VERSION,
      agreementAcceptedAt: now,
      shareAgreementVersion: hasShare ? AGREEMENT_VERSION : undefined,
    });
    db.paymentAttempts.push({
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
    appendOrderEvent(db, { orderId, type: "created", at: now, meta: { channel: "rice", amountRice } });
    const buyer = db.users.find((u) => u.id === session.userId);
    if (buyer) {
      appendNotification(db, {
        userId: buyer.id,
        sub: buyer.sub,
        type: "payment",
        title: "订单待支付",
        body: "订单 " + orderId + " 已创建，请在 30 分钟内完成稻米支付。",
        orderId,
        createdAt: now,
      });
    }
  });

  let intent;
  try {
    intent = await createIntent(externalOrderId, amountRice);
  } catch (e) {
    await mutate((db) => {
      const a = db.paymentAttempts.find((x) => x.id === attemptId);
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
    await mutate((db) => {
      const a = db.paymentAttempts.find((x) => x.id === attemptId);
      if (a) a.status = "failed";
    });
    return NextResponse.json(
      { ok: false, error: { code: "bad_checkout_url", message: e instanceof Error ? e.message : String(e) } },
      { status: 502 },
    );
  }

  const expiresAt = intent.expires_at ? new Date(intent.expires_at).getTime() : now + 30 * 60 * 1000;
  await mutate((db) => {
    const a = db.paymentAttempts.find((x) => x.id === attemptId);
    if (a) {
      a.ricePaymentId = intent.id;
      a.pointId = intent.point_id;
      a.amountRice = String(intent.amount);
      a.expiresAt = Number.isFinite(expiresAt) ? expiresAt : a.expiresAt;
    }
    const o = db.orders.find((x) => x.id === orderId);
    if (o) o.ricePaymentId = intent.id;
  });

  return NextResponse.json({
    ok: true,
    data: {
      orderId,
      redirectUrl: checkoutUrl,
      amountCents: built.amountCents,
      goodsCents: quote.goodsCents,
      shippingFeeCents: quote.shippingFeeCents,
      totalCents: quote.totalCents,
      amountRice,
    },
  });
}
