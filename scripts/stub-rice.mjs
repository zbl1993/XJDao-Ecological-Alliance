#!/usr/bin/env node
/**
 * 本地 Rice 支付网关 stub（仅用于验证我方支付链路，不涉及任何真实资金/真实积分）
 *
 * 用法：node scripts/stub-rice.mjs [--port 19500]
 *
 * 实现官方文档里的两个商户接口：
 *   POST /v1/payment-intents        建单（201）
 *   GET  /v1/payment-intents/:id    查单
 * 外加一个控制面：
 *   POST /__control {id, status, transaction_id, amount}  把某笔设为 succeeded 等
 *   GET  /__state                   看当前所有意图
 */
import http from "node:http";

const args = process.argv.slice(2);
const portIdx = args.indexOf("--port");
const PORT = Number(portIdx >= 0 ? args[portIdx + 1] : 19500) || 19500;
const ORIGIN = "http://127.0.0.1:" + PORT;
const POINT_ID = "stub-point-rice";

const intents = new Map();
let seq = 0;

function json(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-length": Buffer.byteLength(text) });
  res.end(text);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, ORIGIN);
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");

  // ---- 建单 ----
  if (req.method === "POST" && url.pathname === "/v1/payment-intents") {
    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer ")) return json(res, 401, { error: "invalid_app_credential" });
    let body;
    try {
      body = JSON.parse(raw || "{}");
    } catch {
      return json(res, 400, { error: "invalid_request" });
    }
    const ext = String(body.external_order_id ?? "");
    const amount = body.amount;
    if (!ext || typeof amount !== "string" || !/^[1-9]\d*$/.test(amount)) {
      return json(res, 400, { error: "invalid_request" });
    }
    // 幂等：同外部单号同金额复用；不同金额 409
    for (const it of intents.values()) {
      if (it.external_order_id === ext) {
        if (it.amount !== amount) return json(res, 409, { error: "idempotency_conflict" });
        return json(res, 201, { data: it });
      }
    }
    seq += 1;
    const id = "stubpay_" + seq;
    const intent = {
      id,
      external_order_id: ext,
      status: "pending",
      point_id: POINT_ID,
      amount,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      checkout_url: ORIGIN + "/point-checkout/" + id,
      transaction_id: null,
    };
    intents.set(id, intent);
    console.log("[stub] 建单", id, "ext=" + ext, "amount=" + amount);
    return json(res, 201, { data: intent });
  }

  // ---- 查单 ----
  if (req.method === "GET" && url.pathname.startsWith("/v1/payment-intents/")) {
    const id = decodeURIComponent(url.pathname.split("/").pop());
    if (!(req.headers.authorization || "").startsWith("Bearer ")) return json(res, 401, { error: "invalid_app_credential" });
    const it = intents.get(id);
    if (!it) return json(res, 404, { error: "not_found" });
    const { checkout_url, ...rest } = it; // 官方：查单不返回 checkout_url
    return json(res, 200, { data: rest });
  }

  // ---- 控制面：把某笔置为 succeeded（模拟用户在收银台付款成功）----
  if (req.method === "POST" && url.pathname === "/__control") {
    let body;
    try {
      body = JSON.parse(raw || "{}");
    } catch {
      return json(res, 400, { error: "invalid_request" });
    }
    const it = intents.get(String(body.id ?? ""));
    if (!it) return json(res, 404, { error: "not_found" });
    if (body.status) it.status = String(body.status);
    if (body.transaction_id) it.transaction_id = String(body.transaction_id);
    if (body.amount) it.amount = String(body.amount);
    console.log("[stub] 更新", it.id, "→", it.status, it.transaction_id ?? "");
    return json(res, 200, { ok: true, data: it });
  }

  if (req.method === "GET" && url.pathname === "/__state") {
    return json(res, 200, { ok: true, data: [...intents.values()] });
  }

  return json(res, 404, { error: "not_found" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("[stub] Rice stub 监听 " + ORIGIN + "（point_id=" + POINT_ID + "，仅测试用，不产生真实扣款）");
});
