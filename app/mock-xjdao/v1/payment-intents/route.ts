import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { newId, randomToken } from "@/lib/util";

export const dynamic = "force-dynamic";

const KEY = process.env.RICE_PAYMENT_KEY || "mock-rice-key";
const POINT = process.env.RICE_POINT_ID || "mock-point-rice";
const RETURN_URL = process.env.RICE_RETURN_URL || "http://127.0.0.1:3000/rice/return";

function checkoutUrlFor(origin: string, token: string): string {
  const base = process.env.RICE_CHECKOUT_ORIGIN || origin;
  return base.replace(/\/$/, "") + "/point-checkout/" + token;
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = req.headers.get("authorization") || "";
  if (auth !== "Bearer " + KEY) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as { external_order_id?: string; amount?: unknown } | null;
  if (!body || !body.external_order_id) {
    return NextResponse.json({ error: "invalid_request", error_description: "external_order_id required" }, { status: 422 });
  }
  const amount = String(body.amount ?? "");
  if (!/^\d+$/.test(amount) || Number(amount) <= 0) {
    return NextResponse.json({ error: "invalid_amount" }, { status: 422 });
  }
  const externalOrderId = String(body.external_order_id);
  const db = readDb();
  const existing = db.mock.intents.find((i) => i.externalOrderId === externalOrderId);
  if (existing) {
    if (String(existing.amount) !== amount) {
      return NextResponse.json({ error: "idempotency_conflict" }, { status: 409 });
    }
    const payload = {
      id: existing.id,
      status: existing.status,
      point_id: existing.pointId,
      amount: existing.amount,
      expires_at: new Date(existing.expiresAt).toISOString(),
      external_order_id: existing.externalOrderId,
      checkout_url: checkoutUrlFor(req.nextUrl.origin, existing.token),
    };
    return NextResponse.json({ data: payload });
  }

  const intent = {
    id: newId("pi_"),
    externalOrderId,
    amount,
    pointId: POINT,
    status: "pending" as const,
    transactionId: null,
    expiresAt: Date.now() + 30 * 60 * 1000,
    token: randomToken(24),
    createdAt: Date.now(),
  };
  await mutate((d) => {
    d.mock.intents.push(intent);
  });
  return NextResponse.json({
    data: {
      id: intent.id,
      status: intent.status,
      point_id: intent.pointId,
      amount: intent.amount,
      expires_at: new Date(intent.expiresAt).toISOString(),
      checkout_url: checkoutUrlFor(req.nextUrl.origin, intent.token),
    },
  });
}
