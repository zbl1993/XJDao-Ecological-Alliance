import type { VerifyChecks } from "@/lib/types";

const RICE = process.env.RICE_API_BASE_URL || "http://127.0.0.1:3000/mock-xjdao";
const KEY = process.env.RICE_PAYMENT_KEY || "mock-rice-key";
const POINT = process.env.RICE_POINT_ID || "mock-point-rice";
const CHECKOUT_ORIGIN = process.env.RICE_CHECKOUT_ORIGIN || "http://127.0.0.1:3000";
const RETURN_URL = process.env.RICE_RETURN_URL || "http://127.0.0.1:3000/rice/return";

export type RiceIntent = {
  id: string;
  external_order_id: string;
  amount: string | number;
  point_id: string;
  status: string;
  transaction_id?: string | null;
  expires_at?: string | number;
  checkout_url?: string;
};

export function riceConfig() {
  return { api: RICE, pointId: POINT, checkoutOrigin: CHECKOUT_ORIGIN, returnUrl: RETURN_URL };
}

export async function createIntent(externalOrderId: string, amountRice: string): Promise<RiceIntent> {
  const r = await fetch(RICE + "/v1/payment-intents", {
    method: "POST",
    headers: { authorization: "Bearer " + KEY, "content-type": "application/json" },
    body: JSON.stringify({ external_order_id: externalOrderId, amount: amountRice }),
    cache: "no-store",
  });
  const text = await r.text();
  if (r.status === 409) throw new Error("idempotency_conflict");
  if (!r.ok) throw new Error("create intent failed: " + r.status + " " + text.slice(0, 200));
  return (JSON.parse(text) as { data: RiceIntent }).data;
}

export async function getIntent(id: string): Promise<RiceIntent> {
  const r = await fetch(RICE + "/v1/payment-intents/" + encodeURIComponent(id), {
    headers: { authorization: "Bearer " + KEY },
    cache: "no-store",
  });
  if (!r.ok) throw new Error("get intent failed: " + r.status);
  return ((await r.json()) as { data: RiceIntent }).data;
}

export function assertCheckoutUrl(u: string): string {
  const url = new URL(u);
  if (url.origin !== CHECKOUT_ORIGIN || !url.pathname.startsWith("/point-checkout/")) {
    throw new Error("unexpected checkout url");
  }
  return url.toString();
}

export function verifyPaid(intent: RiceIntent, local: { ricePaymentId: string | null; externalOrderId: string; amountRice: string }): {
  ok: boolean;
  checks: VerifyChecks;
} {
  const checks: VerifyChecks = {
    id: intent.id === local.ricePaymentId,
    external: intent.external_order_id === local.externalOrderId,
    point: intent.point_id === POINT,
    amount: String(intent.amount) === String(local.amountRice),
    status: intent.status === "succeeded" && typeof intent.transaction_id === "string" && intent.transaction_id.length > 0,
  };
  return { ok: Object.values(checks).every(Boolean), checks };
}
