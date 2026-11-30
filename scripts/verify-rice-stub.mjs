#!/usr/bin/env node
/**
 * 用本地 Rice stub 验证「支付成功 → 五项核对 → 幂等交付」整条链路
 * （不涉及真实资金；只证明我方代码在官方契约下行为正确）
 *
 * 前置：
 *   1) node scripts/stub-rice.mjs --port 19500
 *   2) 另一个实例指向 stub：
 *      DB_FILE=db.stub.json RICE_API_BASE_URL=http://127.0.0.1:19500 \
 *      RICE_CHECKOUT_ORIGIN=http://127.0.0.1:19500 RICE_PAYMENT_KEY=stub RICE_POINT_ID=stub-point-rice \
 *      NEXT_DIST_DIR=.next-real  → next start -p 3006
 *
 * 用法：node scripts/verify-rice-stub.mjs [--app 3006] [--stub 19500] [--db db.stub.json]
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./env-file.mjs";

const args = process.argv.slice(2);
const val = (name, d) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const APP = "http://127.0.0.1:" + val("--app", 3006);
const STUB = "http://127.0.0.1:" + val("--stub", 19500);
const DB_FILE = val("--db", "db.stub.json");
const DB_PATH = path.join(ROOT, "data", DB_FILE);

let pass = 0;
let fail = 0;
const ok = (n, m) => {
  pass += 1;
  console.log("PASS " + n + " " + m);
};
const bad = (n, m) => {
  fail += 1;
  console.log("FAIL " + n + " " + m);
};

function readDb() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

const db0 = readDb();
const bound = db0.sessions.filter((s) => s.userId).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
if (!bound.length) {
  console.error("db 里没有已登录会话：" + DB_FILE);
  process.exit(1);
}
const sid = bound[0].id;
const headers = { cookie: "sid=" + sid, "content-type": "application/json" };

const post = async (url, body) => {
  const r = await fetch(url, { method: "POST", headers: body ? headers : { cookie: headers.cookie }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, json: await r.json().catch(() => null) };
};
const get = async (url, follow = "manual") => {
  const r = await fetch(url, { headers: { cookie: headers.cookie }, redirect: follow });
  return { status: r.status, location: r.headers.get("location"), json: r.headers.get("content-type")?.includes("json") ? await r.json().catch(() => null) : null };
};

console.log("=== 用 stub 验证真实契约下的支付链路（不产生真实扣款）===");
console.log("app:", APP, "| stub:", STUB, "| db:", DB_FILE, "| 登录:", db0.users[0]?.handle);

// 1) 建单
const co = await post(APP + "/api/checkout", { items: [{ kind: "product", productId: "p_test_1rice", qty: 1 }], payWith: "rice", agreed: true });
if (co.status === 200 && co.json?.ok) ok(1, "建单 200，order=" + co.json.data.orderId + "，稻米=" + co.json.data.amountRice);
else {
  bad(1, "建单失败：" + co.status + " " + JSON.stringify(co.json).slice(0, 200));
  process.exit(1);
}
const orderId = co.json.data.orderId;
const checkoutUrl = co.json.data.redirectUrl;
const intentId = decodeURIComponent(new URL(checkoutUrl).pathname.split("/").pop());
console.log("   checkout_url:", checkoutUrl.slice(0, 80) + "…");

// 2) 校验收银台地址（origin + 路径）与 intent 契约
if (new URL(checkoutUrl).origin === STUB) ok(2, "checkout_url origin 与配置一致");
else bad(2, "checkout_url origin 不符：" + checkoutUrl);

const st = await get(STUB + "/__state");
const intent = st.json.data.find((x) => x.id === intentId);
if (intent && intent.external_order_id === "eco-" + orderId + "-1" && intent.amount === "1" && intent.point_id === "stub-point-rice") {
  ok(3, "建单外部单号/金额/积分 ID 均正确（" + intent.external_order_id + "）");
} else bad(3, "意图字段不符：" + JSON.stringify(intent));

// 4) 未支付时查单 → 应 pending 且不交付
const before = await get(APP + "/rice/return?rice_order_id=" + encodeURIComponent(intentId));
const dbPending = readDb();
const orderPending = dbPending.orders.find((o) => o.id === orderId);
if (/rice=pending/.test(before.location || "") && orderPending.status === "unpaid" && dbPending.deliveries.filter((d) => d.orderId === orderId).length === 0) {
  ok(4, "未支付时回跳 → pending，不交付（0 条交付）");
} else bad(4, "未支付时行为异常：" + (before.location || "") + " status=" + orderPending.status);

// 5) 模拟用户在收银台付款成功
const ctl = await fetch(STUB + "/__control", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ id: intentId, status: "succeeded", transaction_id: "tx_stub_" + Date.now() }),
});
if (ctl.status === 200) ok(5, "stub 将该笔置为 succeeded（模拟用户付款成功）");
else bad(5, "stub 控制面失败：" + ctl.status);

// 6) 回跳三次 → 只交付一次
const shots = [];
for (let i = 0; i < 3; i += 1) shots.push(await get(APP + "/rice/return?rice_order_id=" + encodeURIComponent(intentId)));
const dbPaid = readDb();
const order = dbPaid.orders.find((o) => o.id === orderId);
const deliveries = dbPaid.deliveries.filter((d) => d.orderId === orderId);
const attempt = dbPaid.paymentAttempts.find((a) => a.orderId === orderId);

if (order.status === "paid" && order.transactionId && shots.every((s) => /rice=paid/.test(s.location || ""))) {
  ok(6, "三项核验后订单 paid，回跳全部 rice=paid（transaction=" + order.transactionId.slice(0, 18) + "…）");
} else bad(6, "订单未正确置为 paid：" + order.status);

if (deliveries.length === 1) ok(7, "连续回跳 3 次 → 交付记录仍为 1 条（幂等）");
else bad(7, "交付记录 " + deliveries.length + " 条（应为 1）");

if (attempt.status === "succeeded" && attempt.transactionId === order.transactionId) ok(8, "支付尝试状态 succeeded 且交易号一致");
else bad(8, "支付尝试状态异常：" + attempt.status);

// 9) 五项核对明细
const lv = order.lastVerification;
if (lv && lv.ok && Object.values(lv.checks || {}).every(Boolean)) ok(9, "五项核对全绿：" + JSON.stringify(lv.checks));
else bad(9, "五项核对未全绿：" + JSON.stringify(lv));

// 10) 重复建单（同外部单号同金额）→ 幂等复用同一意图
const again = await fetch(STUB + "/v1/payment-intents", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer stub-key" },
  body: JSON.stringify({ external_order_id: "eco-" + orderId + "-1", amount: "1" }),
});
const againJson = await again.json();
if (again.status === 201 && againJson.data.id === intentId) ok(10, "同外部单号同金额重试 → 复用同一 Rice 意图（201）");
else bad(10, "幂等复用失败：" + again.status + " " + JSON.stringify(againJson).slice(0, 120));

// 11) 同外部单号改金额 → 409
const conflict = await fetch(STUB + "/v1/payment-intents", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer stub-key" },
  body: JSON.stringify({ external_order_id: "eco-" + orderId + "-1", amount: "2" }),
});
if (conflict.status === 409) ok(11, "同外部单号改金额 → 409 idempotency_conflict");
else bad(11, "应返回 409，实际 " + conflict.status);

console.log("");
console.log("结果：" + pass + "/" + (pass + fail) + " PASS" + (fail ? " · " + fail + " FAIL" : ""));
process.exit(fail ? 1 : 0);
