import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { reconcileOrder } from "@/lib/fulfill";
import { requestBase } from "@/lib/base";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const riceOrderId = req.nextUrl.searchParams.get("rice_order_id");
  const origin = requestBase(req);
  if (!riceOrderId) {
    return NextResponse.redirect(new URL("/me?pay_error=missing", origin), 302);
  }
  const db = readDb();
  const attempt = db.paymentAttempts.find((a) => a.ricePaymentId === riceOrderId);
  if (!attempt) {
    return NextResponse.redirect(new URL("/me?pay_error=unknown", origin), 302);
  }
  const result = await reconcileOrder(attempt.orderId);
  const target = new URL("/order/" + encodeURIComponent(attempt.orderId), origin);
  target.searchParams.set("rice", result.status);
  return NextResponse.redirect(target, 302);
}
