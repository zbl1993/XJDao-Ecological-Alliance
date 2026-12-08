import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { isAdminSub } from "@/lib/admin";
import { currentSession } from "@/lib/session";
import { appendNotification } from "@/lib/notifications";
import { appendOrderEvent } from "@/lib/order-events";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return NextResponse.json({ ok: false, error: { code: "forbidden", message: "仅联盟运营可处理售后" } }, { status: 403 });
  }
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { decision?: string; reply?: string } | null;
  const decision = body?.decision;
  if (decision !== "approve" && decision !== "reject") {
    return NextResponse.json({ ok: false, error: { code: "invalid_decision" } }, { status: 422 });
  }
  const record = db.afterSales.find((r) => r.id === id);
  if (!record) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  if (record.status !== "pending") {
    return NextResponse.json({ ok: false, error: { code: "already_reviewed", message: "该售后已处理" } }, { status: 409 });
  }
  await mutate((d) => {
    const target = d.afterSales.find((r) => r.id === id);
    if (!target) return;
    target.status = decision === "approve" ? "approved" : "rejected";
    target.reviewedAt = Date.now();
    target.reviewerSub = user.sub;
    target.reply = String(body?.reply || (decision === "approve" ? "已受理，48 小时内按原路退款/补发" : "不符合售后条件，已驳回")).slice(0, 200);
    target.history = [
      ...(Array.isArray(target.history) ? target.history : []),
      { status: decision === "approve" ? "approved" : "rejected", at: target.reviewedAt ?? Date.now(), actorSub: user.sub, reply: target.reply },
    ];
    const order = d.orders.find((o) => o.id === target.orderId);
    if (order && decision === "approve") {
      order.fulfillment = { ...(order.fulfillment ?? { status: "shipped" }), status: "refunding" };
      appendOrderEvent(d, { orderId: target.orderId, type: "refunding", at: Date.now(), actorSub: user.sub });
    }
    appendOrderEvent(d, {
      orderId: target.orderId,
      type: decision === "approve" ? "after_sales_approved" : "after_sales_rejected",
      at: target.reviewedAt ?? Date.now(),
      actorSub: user.sub,
      meta: target.reply ? { reply: target.reply } : undefined,
    });
    const buyer = d.users.find((u) => u.sub === target.sub);
    if (buyer) {
      appendNotification(d, {
        userId: buyer.id,
        sub: buyer.sub,
        type: "aftersales",
        title: decision === "approve" ? "售后已受理" : "售后被驳回",
        body:
          "订单 " + target.orderId + " 的售后处理结果：" +
          (target.reply || (decision === "approve" ? "已受理" : "已驳回")) +
          (decision === "approve" ? "，退款/补发将按原路处理。" : "。如有疑问可联系联盟客服。"),
        orderId: target.orderId,
        createdAt: target.reviewedAt,
      });
    }
  });
  return NextResponse.json({ ok: true, data: { id, status: decision === "approve" ? "approved" : "rejected" } });
}
