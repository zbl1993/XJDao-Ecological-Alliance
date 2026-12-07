import type { VerifyChecks } from "@/lib/types";
import { platformBase } from "@/lib/base";

const MOCK_RICE = "http://127.0.0.1:3000/mock-xjdao";
const MOCK_KEY = "mock-rice-key";
const MOCK_POINT = "mock-point-rice";
const MOCK_CHECKOUT = "http://127.0.0.1:3000";
const MOCK_RETURN = "http://127.0.0.1:3000/rice/return";

export type RiceMode = "mock" | "real";

/** 稻米通道与 xjdao 共用 XJDAO_MODE：mock 走本站 /mock-xjdao，real 走 xjdao.net */
export function riceMode(): RiceMode {
  return process.env.XJDAO_MODE === "real" ? "real" : "mock";
}

function readEnv(name: string): string {
  return (process.env[name] || "").trim();
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/** 本地回环地址（127.0.0.1 / localhost / [::1]）：只允许在 stub 联调时用 HTTP */
function isLoopback(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "127.0.0.1" || host === "localhost" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

/** 是否满足「真实上游必须是 HTTPS」，本地回环除外（供 scripts/stub-rice.mjs 联调） */
function isAcceptableUpstream(url: string): boolean {
  return url.startsWith("https://") || (url.startsWith("http://") && isLoopback(url));
}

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

export type RiceConfig = { api: string; pointId: string; paymentKey: string; checkoutOrigin: string; returnUrl: string };

/** 真实模式的配置体检（不含密钥，可进日志）。 */
export function riceConfigIssues(): string[] {
  if (riceMode() !== "real") return [];
  const issues: string[] = [];
  const api = readEnv("RICE_API_BASE_URL");
  const key = readEnv("RICE_PAYMENT_KEY");
  const point = readEnv("RICE_POINT_ID");
  const checkout = readEnv("RICE_CHECKOUT_ORIGIN");
  const ret = readEnv("RICE_RETURN_URL");
  if (!api) issues.push("缺少 RICE_API_BASE_URL（真实模式应填 https://xjdao.net）");
  else if (!isAcceptableUpstream(api)) issues.push("RICE_API_BASE_URL 必须是 HTTPS（本地回环地址除外）");
  if (!key || /^mock/i.test(key)) issues.push("RICE_PAYMENT_KEY 未填或仍是 mock 值（xjdao/developer/payments 申请）");
  if (!point || /^mock/i.test(point)) issues.push("RICE_POINT_ID 未填或仍是 mock 值");
  if (!checkout) issues.push("缺少 RICE_CHECKOUT_ORIGIN（真实模式应填 https://xjdao.net）");
  else if (!isAcceptableUpstream(checkout)) issues.push("RICE_CHECKOUT_ORIGIN 必须是 HTTPS（本地回环地址除外）");
  if (!ret) issues.push("缺少 RICE_RETURN_URL");
  else if (!ret.startsWith("https://")) issues.push("RICE_RETURN_URL 必须是公网 HTTPS（xjdao 收银台回跳）");
  return issues;
}

export function riceConfig(): RiceConfig {
  const real = riceMode() === "real";
  const pick = (name: string, mockDefault: string): string => {
    const v = readEnv(name);
    if (v) return trimSlash(v);
    return real ? "" : mockDefault;
  };
  // 与 xjdao 相同：公网部署且未手填时，用平台 origin 推导 mock 收银台地址
  const deployBase = real ? "" : platformBase();
  const cfg: RiceConfig = {
    api: pick("RICE_API_BASE_URL", deployBase ? deployBase + "/mock-xjdao" : MOCK_RICE),
    pointId: pick("RICE_POINT_ID", MOCK_POINT),
    paymentKey: pick("RICE_PAYMENT_KEY", MOCK_KEY),
    checkoutOrigin: pick("RICE_CHECKOUT_ORIGIN", deployBase || MOCK_CHECKOUT),
    returnUrl: pick("RICE_RETURN_URL", deployBase ? deployBase + "/rice/return" : MOCK_RETURN),
  };
  if (real) {
    const issues = riceConfigIssues();
    if (issues.length) throw new Error("RICE_REAL_CONFIG_INVALID: " + issues.join("；"));
  }
  return cfg;
}

export async function createIntent(externalOrderId: string, amountRice: string): Promise<RiceIntent> {
  const cfg = riceConfig();
  const r = await fetch(cfg.api + "/v1/payment-intents", {
    method: "POST",
    headers: { authorization: "Bearer " + cfg.paymentKey, "content-type": "application/json" },
    body: JSON.stringify({ external_order_id: externalOrderId, amount: amountRice }),
    cache: "no-store",
  });
  const text = await r.text();
  if (r.status === 409) throw new Error("idempotency_conflict");
  if (!r.ok) throw new Error("create intent failed: " + r.status + " " + text.slice(0, 200));
  return (JSON.parse(text) as { data: RiceIntent }).data;
}

export async function getIntent(id: string): Promise<RiceIntent> {
  const cfg = riceConfig();
  const r = await fetch(cfg.api + "/v1/payment-intents/" + encodeURIComponent(id), {
    headers: { authorization: "Bearer " + cfg.paymentKey },
    cache: "no-store",
  });
  if (!r.ok) throw new Error("get intent failed: " + r.status);
  return ((await r.json()) as { data: RiceIntent }).data;
}

export function assertCheckoutUrl(u: string): string {
  const cfg = riceConfig();
  const url = new URL(u);
  if (url.origin !== cfg.checkoutOrigin || !url.pathname.startsWith("/point-checkout/")) {
    throw new Error("unexpected checkout url");
  }
  return url.toString();
}

export function verifyPaid(intent: RiceIntent, local: { ricePaymentId: string | null; externalOrderId: string; amountRice: string }): {
  ok: boolean;
  checks: VerifyChecks;
} {
  const cfg = riceConfig();
  const checks: VerifyChecks = {
    id: intent.id === local.ricePaymentId,
    external: intent.external_order_id === local.externalOrderId,
    point: intent.point_id === cfg.pointId,
    amount: String(intent.amount) === String(local.amountRice),
    status: intent.status === "succeeded" && typeof intent.transaction_id === "string" && intent.transaction_id.length > 0,
  };
  return { ok: Object.values(checks).every(Boolean), checks };
}
