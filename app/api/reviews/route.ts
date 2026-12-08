import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { newId } from "@/lib/util";
import type { ReviewRecord } from "@/lib/types";
import { appendOrderEvent } from "@/lib/order-events";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { orderId?: string; productId?: string; rating?: number; text?: string } | null;
  const orderId = String(body?.orderId || "");
  const productId = String(body?.productId || "");
  const rating = Math.floor(Number(body?.rating));
  const text = String(body?.text || "").trim();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order || order.userId !== user.id) return NextResponse.json({ ok: false, error: { code: "not_found", message: "订单不存在" } }, { status: 404 });
  if (order.status !== "paid") return NextResponse.json({ ok: false, error: { code: "not_paid", message: "仅已支付订单可评价" } }, { status: 422 });
  const item = order.items.find((i) => i.productId === productId);
  if (!item || item.kind === "share") return NextResponse.json({ ok: false, error: { code: "invalid_item", message: "订单中无该商品" } }, { status: 422 });
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) return NextResponse.json({ ok: false, error: { code: "invalid_rating", message: "评分需为 1~5" } }, { status: 422 });
  if (text.length < 2) return NextResponse.json({ ok: false, error: { code: "text_required", message: "请填写至少 2 个字的评价" } }, { status: 422 });

  const existing = db.reviews.find((r) => r.orderId === orderId && r.productId === productId && r.sub === user.sub);
  if (existing) return NextResponse.json({ ok: false, error: { code: "already_reviewed", message: "该商品已评价" } }, { status: 409 });

  const record: ReviewRecord = {
    id: newId("rev_"),
    orderId,
    sub: user.sub,
    farmId: item.farmId,
    productId,
    rating,
    text: text.slice(0, 300),
    channel: "online",
    createdAt: Date.now(),
    status: "approved",
  };
  await mutate((d) => {
    d.reviews.push(record);
    appendOrderEvent(d, {
      orderId,
      type: "reviewed",
      at: record.createdAt,
      actorSub: user.sub,
      meta: { productId, rating },
    });
  });
  return NextResponse.json({ ok: true, data: { id: record.id, farmId: record.farmId, rating: record.rating } });
}
