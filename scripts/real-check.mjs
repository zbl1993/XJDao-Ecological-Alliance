#!/usr/bin/env node
/**
 * 真实连接 · 手工验证工具（用数据库里已登录的会话，不需要浏览器）
 *
 * 用法：
 *   node scripts/real-check.mjs --me                     # 当前登录身份
 *   node scripts/real-check.mjs --publish a1             # D3 真实发帖
 *   node scripts/real-check.mjs --order p581 1           # D2 建单（不支付），打印收银台链接
 *   node scripts/real-check.mjs --order-status <orderId> # 查订单/支付结果
 *
 * 前提：真实实例在跑（scripts/run-real.mjs），且浏览器里已经登录过一次。
 * 说明：只在本地 http://127.0.0.1:<port> 上调用自己的接口，不碰任何第三方凭证。
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadEnvFile } from "./env-file.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
function flagValue(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const PORT = Number(flagValue("--port", 3005));
const BASE = "http://127.0.0.1:" + PORT;

const env = loadEnvFile() || {};
const dbFile = env.DB_FILE || "db.real.json";
const db = JSON.parse(fs.readFileSync(path.join(ROOT, "data", dbFile), "utf8"));

const bound = db.sessions.filter((s) => s.userId).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
if (!bound.length) {
  console.error("数据库里没有已登录会话：先在浏览器完成一次登录（/api/auth/start）");
  process.exit(1);
}
const session = bound[0];
const user = db.users.find((u) => u.id === session.userId);
const tokenValid = session.tokenExpiresAt && Date.now() < session.tokenExpiresAt;

console.log("登录身份:", user?.handle, "| sub:", user?.sub);
console.log("会话    :", session.id.slice(0, 16), "| token:", tokenValid ? "有效，至 " + new Date(session.tokenExpiresAt).toLocaleTimeString("zh-CN") : "已过期（" + new Date(session.tokenExpiresAt).toLocaleTimeString("zh-CN") + "）→ 需重新登录");
console.log("scope   :", JSON.stringify(session.scopes));

async function call(method, pathname, body) {
  const r = await fetch(BASE + pathname, {
    method,
    headers: { cookie: "sid=" + session.id, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const text = await r.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* 非 JSON */
  }
  return { status: r.status, json, text };
}

if (flag("--me")) {
  const r = await call("GET", "/api/me");
  console.log("\n/api/me →", r.status);
  console.log(JSON.stringify(r.json ?? r.text.slice(0, 300), null, 2).slice(0, 1200));
}

if (flag("--publish")) {
  const id = flagValue("--publish", "a1");
  const r = await call("POST", "/api/activities/" + encodeURIComponent(id) + "/publish", { next: "/" });
  console.log("\nD3 发帖 →", r.status);
  console.log(JSON.stringify(r.json ?? r.text.slice(0, 400), null, 2));
}

if (flag("--order")) {
  const productId = flagValue("--order");
  const qty = Number(args[args.indexOf("--order") + 2] || 1);
  const r = await call("POST", "/api/checkout", {
    items: [{ kind: "product", productId, qty }],
    payWith: "rice",
    agreed: true,
  });
  console.log("\nD2 建单 →", r.status);
  console.log(JSON.stringify(r.json ?? r.text.slice(0, 400), null, 2));
}

if (flag("--order-status")) {
  const orderId = flagValue("--order-status");
  const r = await call("GET", "/api/orders/" + encodeURIComponent(orderId));
  console.log("\n订单状态 →", r.status);
  console.log(JSON.stringify(r.json ?? r.text.slice(0, 400), null, 2).slice(0, 1500));
}
