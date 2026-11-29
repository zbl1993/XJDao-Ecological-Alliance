import { mutate, readDb } from "@/lib/db";
import { getIntent, verifyPaid, type RiceIntent } from "@/lib/rice";
import { newId } from "@/lib/util";
import type { VerifyChecks } from "@/lib/types";
import { appendNotification } from "@/lib/notifications";
import { appendOrderEvent } from "@/lib/order-events";
import { recordQuotaUsage } from "@/lib/quota";
import { recordDeliverySchedules } from "@/lib/delivery-schedule";

export type ReconcileStatus = "paid" | "pending" | "expired" | "verify_failed" | "unknown";

export type ReconcileResult = {
  status: ReconcileStatus;
  ok: boolean;
  checks?: VerifyChecks;
  deliveryCount: number;
  transactionId: string | null;
  delivered: boolean;
  error?: string;
};

/**
 * 回跳 / 查单 / 交付的唯一入口（幂等）。
 * 规则：只有五项核验全绿才交付；已交付的订单不再产生第二条交付记录。
 */
export async function reconcileOrder(orderId: string): Promise<ReconcileResult> {
  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) {
    return { status: "unknown", ok: false, deliveryCount: 0, transactionId: null, delivered: false };
  }
  const countDeliveries = (d: typeof db) => d.deliveries.filter((x) => x.orderId === orderId).length;
  const attempts = db.paymentAttempts.filter((a) => a.orderId === orderId).sort((a, b) => b.createdAt - a.createdAt);
  const attempt = attempts[0];

  if (order.status === "paid") {
    return {
      status: "paid",
      ok: true,
      deliveryCount: countDeliveries(db),
      transactionId: order.transactionId,
      delivered: false,
    };
  }
  if (!attempt?.ricePaymentId) {
    return { status: "pending", ok: false, deliveryCount: countDeliveries(db), transactionId: null, delivered: false };
  }
  if (attempt.expiresAt && Date.now() > attempt.expiresAt) {
    const count = await mutate((d) => {
      const o = d.orders.find((x) => x.id === orderId);
      const a = d.paymentAttempts.find((x) => x.id === attempt.id);
      const user = o ? d.users.find((u) => u.id === o.userId) : undefined;
      if (o && o.status === "unpaid") {
        o.status = "expired";
        appendOrderEvent(d, { orderId, type: "payment_expired", at: Date.now() });
        if (user) {
          appendNotification(d, {
            userId: user.id,
            sub: user.sub,
            type: "payment",
            title: "支付已过期",
            body: "订单 " + orderId + " 的支付单已过期，可回到结算页重新发起支付。",
            orderId,
          });
        }
      }
      if (a && a.status === "pending") a.status = "expired";
      return d.deliveries.filter((x) => x.orderId === orderId).length;
    });
    return { status: "expired", ok: false, deliveryCount: count, transactionId: null, delivered: false };
  }

  let intent: RiceIntent;
  try {
    intent = await getIntent(attempt.ricePaymentId);
  } catch (e) {
    return {
      status: "pending",
      ok: false,
      deliveryCount: countDeliveries(db),
      transactionId: null,
      delivered: false,
      error: "query_failed: " + (e instanceof Error ? e.message : String(e)),
    };
  }

  const verdict = verifyPaid(intent, attempt);
  if (!verdict.ok) {
    const expired = intent.status === "expired";
    const count = await mutate((d) => {
      const o = d.orders.find((x) => x.id === orderId);
      if (!o) return 0;
      o.lastVerification = { ok: false, checks: verdict.checks, at: Date.now() };
      if (!expired && intent.status !== "pending") {
        const already = d.orderEvents.some?.((e) => e.orderId === orderId && e.type === "payment_failed") ?? false;
        if (!already) {
          appendOrderEvent(d, { orderId, type: "payment_failed", at: Date.now(), meta: { verifyStatus: intent.status } });
        }
      }
      if (expired && o.status === "unpaid") {
        o.status = "expired";
        appendOrderEvent(d, { orderId, type: "payment_expired", at: Date.now() });
        const user = d.users.find((u) => u.id === o.userId);
        if (user) {
          appendNotification(d, {
            userId: user.id,
            sub: user.sub,
            type: "payment",
            title: "支付已过期",
            body: "订单 " + orderId + " 的支付单已过期，可回到结算页重新发起支付。",
            orderId,
          });
        }
      }
      return d.deliveries.filter((x) => x.orderId === orderId).length;
    });
    if (intent.status === "pending") {
      return { status: "pending", checks: verdict.checks, ok: false, deliveryCount: count, transactionId: null, delivered: false };
    }
    if (expired) {
      return { status: "expired", checks: verdict.checks, ok: false, deliveryCount: count, transactionId: null, delivered: false };
    }
    return { status: "verify_failed", checks: verdict.checks, ok: false, deliveryCount: count, transactionId: null, delivered: false };
  }

  const outcome = await mutate((d) => {
    const o = d.orders.find((x) => x.id === orderId);
    const a = d.paymentAttempts.find((x) => x.id === attempt.id);
    const deliveries = d.deliveries.filter((x) => x.orderId === orderId).length;
    if (!o || !a) return { delivered: false, count: deliveries, tx: null as string | null };
    if (o.status === "paid") return { delivered: false, count: deliveries, tx: o.transactionId };
    const tx = String(intent.transaction_id);
    const dup = d.orders.find((x) => x.id !== orderId && x.transactionId === tx);
    if (dup) {
      o.lastVerification = { ok: false, checks: { ...verdict.checks, id: false }, at: Date.now() };
      return { delivered: false, count: deliveries, tx: null };
    }
    o.status = "paid";
    o.transactionId = tx;
    o.fulfillmentStatus = "done";
    o.paidAt = Date.now();
    o.lastVerification = { ok: true, checks: verdict.checks, at: Date.now() };
    a.status = "succeeded";
    a.transactionId = tx;
    d.deliveries.push({ id: newId("dlv_"), orderId, attemptId: a.id, transactionId: tx, at: Date.now() });
    appendOrderEvent(d, { orderId, type: "paid", at: o.paidAt ?? Date.now(), meta: { channel: "rice", transactionId: tx } });
    recordQuotaUsage(d, o.items, o.paidAt ?? Date.now());
    recordDeliverySchedules(d, o, o.paidAt ?? Date.now());
    const buyer = d.users.find((u) => u.id === o.userId);
    if (buyer) {
      appendNotification(d, {
        userId: buyer.id,
        sub: buyer.sub,
        type: "payment",
        title: "支付成功",
        body: "订单 " + orderId + " 已支付并交付，五项核验通过，农场将按承诺时效发货。",
        orderId,
        createdAt: o.paidAt,
        meta: { transactionId: tx },
      });
    }
    return { delivered: true, count: deliveries + 1, tx };
  });

  return {
    status: "paid",
    ok: true,
    checks: verdict.checks,
    deliveryCount: outcome.count,
    transactionId: outcome.tx,
    delivered: outcome.delivered,
  };
}
