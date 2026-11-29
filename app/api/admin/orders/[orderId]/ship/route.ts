import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb } from "@/lib/db";
import { isAdminSub } from "@/lib/admin";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ orderId: string }> }) {
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return NextResponse.json({ ok: false, error: { code: "forbidden", message: "仅联盟运营可操作发货" } }, { status: 403 });
  }
  const { orderId } = await ctx.params;
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  if (order.status !== "paid") {
    return NextResponse.json({ ok: false, error: { code: "not_paid", message: "订单未支付，不能发货" } }, { status: 422 });
  }
  const body = (await req.json().catch(() => null)) as { carrier?: string; trackingNo?: string; action?: string; reason?: string } | null;
  const action = body?.action === "deliver" ? "deliver" : body?.action === "delay" ? "delay" : "ship";
  if (action === "delay") {
    const reason = String(body?.reason || "").trim();
    if (reason.length < 2) {
      return NextResponse.json({ ok: false, error: { code: "reason_required", message: "请填写延迟发货原因" } }, { status: 422 });
    }
    await mutate((d) => {
      const target = d.orders.find((o) => o.id === orderId);
      if (!target) return;
      target.fulfillment = { ...(target.fulfillment ?? { status: "pending" }), status: "delayed", delayReason: reason.slice(0, 120) };
    });
    return NextResponse.json({ ok: true, data: { orderId, status: "delayed", reason } });
  }
  if (action === "ship") {
    const carrier = String(body?.carrier || "").trim();
    const trackingNo = String(body?.trackingNo || "").trim();
    if (!carrier || trackingNo.length < 4) {
      return NextResponse.json({ ok: false, error: { code: "invalid_shipping", message: "请填写承运商与物流单号（≥4 位）" } }, { status: 422 });
    }
    await mutate((d) => {
      const target = d.orders.find((o) => o.id === orderId);
      if (!target) return;
      target.fulfillment = { status: "shipped", carrier, trackingNo, shippedAt: Date.now() };
      target.fulfillmentStatus = "done";
    });
    return NextResponse.json({ ok: true, data: { orderId, status: "shipped", carrier, trackingNo } });
  }
  await mutate((d) => {
    const target = d.orders.find((o) => o.id === orderId);
    if (!target) return;
    target.fulfillment = { ...(target.fulfillment ?? { status: "shipped" }), status: "delivered", deliveredAt: Date.now() };
  });
  return NextResponse.json({ ok: true, data: { orderId, status: "delivered" } });
}
