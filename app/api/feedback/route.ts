import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { createTicket, listMyTickets } from "@/lib/feedback";
import { readDb, ensureFresh } from "@/lib/db";
import type { FeedbackType } from "@/lib/types";

export const dynamic = "force-dynamic";

const TYPES: FeedbackType[] = ["product", "logistics", "aftersales", "feature", "other"];

export async function GET() {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  return NextResponse.json({ ok: true, data: { tickets: listMyTickets(auth.user.id) } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = await currentUser();
  const body = (await req.json().catch(() => null)) as { type?: string; content?: string; orderId?: string; contact?: string } | null;
  const type = (body?.type ?? "other") as FeedbackType;
  const content = String(body?.content ?? "").trim();
  if (!TYPES.includes(type)) return NextResponse.json({ ok: false, error: { code: "invalid_type" } }, { status: 422 });
  if (content.length < 5) return NextResponse.json({ ok: false, error: { code: "content_too_short", message: "请填写至少 5 个字的反馈内容" } }, { status: 422 });
  let orderId: string | undefined;
  if (auth && body?.orderId) {
    const order = readDb().orders.find((o) => o.id === body.orderId && o.userId === auth.user.id);
    if (!order) return NextResponse.json({ ok: false, error: { code: "order_not_found" } }, { status: 404 });
    orderId = order.id;
  }
  const ticket = await createTicket({
    userId: auth?.user.id ?? null,
    sub: auth?.user.sub ?? null,
    type,
    content,
    orderId,
    contact: typeof body?.contact === "string" ? body.contact.slice(0, 80) : undefined,
  });
  return NextResponse.json({ ok: true, data: ticket }, { status: 201 });
}
