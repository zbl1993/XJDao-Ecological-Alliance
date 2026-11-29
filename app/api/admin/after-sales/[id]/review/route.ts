import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb } from "@/lib/db";
import { isAdminSub } from "@/lib/admin";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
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
    const order = d.orders.find((o) => o.id === target.orderId);
    if (order && decision === "approve") {
      order.fulfillment = { ...(order.fulfillment ?? { status: "shipped" }), status: "refunding" };
    }
  });
  return NextResponse.json({ ok: true, data: { id, status: decision === "approve" ? "approved" : "rejected" } });
}
