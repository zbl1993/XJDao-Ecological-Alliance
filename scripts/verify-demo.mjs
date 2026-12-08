#!/usr/bin/env node
/**
 * 生态联盟 · 演示验收脚本（7 个 case，退出码 0/1）
 * 用法：
 *   node scripts/verify-demo.mjs
 *   node scripts/verify-demo.mjs http://127.0.0.1:3001
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.argv[2] || process.env.APP_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DB_FILE = process.env.DB_FILE || (BASE.includes(":3001") ? "db.evo.json" : "db.json");
const DB_PATH = path.join(ROOT, "data", DB_FILE);
const T0 = Date.now();

// ---- 远程状态支持：当站点部署在云端（状态存在 Netlify Blobs）时，
// 通过受保护的 /api/probe?act=state 读取云端数据库快照，替代本地 data/*.json ----
const STATE_KEY =
  process.env.VERIFY_STATE_KEY ||
  (() => {
    try {
      return fs.readFileSync(path.join(ROOT, ".verify-state-key"), "utf8").trim();
    } catch {
      return "";
    }
  })();
const LOCAL_BASE = /127\.0\.0\.1|localhost/.test(BASE);
const REMOTE_STATE = process.env.VERIFY_REMOTE_STATE === "1" || (!LOCAL_BASE && Boolean(STATE_KEY));
const STATE_URL = process.env.VERIFY_STATE_URL || BASE + "/api/probe?act=state&key=" + encodeURIComponent(STATE_KEY);
let stateCache = null;

async function refreshState() {
  if (!REMOTE_STATE) return;
  const res = await fetch(STATE_URL, { headers: { accept: "application/json" } });
  const body = await res.json().catch(() => null);
  if (!body || res.status !== 200) {
    throw new Error("读取云端状态失败 " + res.status + " " + JSON.stringify(body).slice(0, 120));
  }
  stateCache = body;
}

let pass = 0;
let fail = 0;
const failures = [];

function ok(n, name, detail) {
  pass += 1;
  console.log("PASS " + n + "/7 " + name + (detail ? " (" + detail + ")" : ""));
}
function bad(n, name, reason) {
  fail += 1;
  failures.push(name + ": " + reason);
  console.log("FAIL " + n + "/7 " + name + ": " + reason);
}

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  absorb(res) {
    const list = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
    for (const raw of list) {
      const pair = String(raw).split(";")[0];
      const idx = pair.indexOf("=");
      if (idx > 0) this.cookies.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    }
  }
  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => k + "=" + v)
      .join("; ");
  }
}

async function request(url, options = {}, jar) {
  const headers = { ...(options.headers || {}) };
  if (jar) {
    const cookie = jar.header();
    if (cookie) headers.cookie = cookie;
  }
  const res = await fetch(url, { ...options, headers, redirect: options.redirect || "manual" });
  if (jar) jar.absorb(res);
  return res;
}

function jsonBody(res) {
  return res.json().catch(() => null);
}

async function loginAs(sub = "aaron") {
  const jar = new CookieJar();
  const start = await request(BASE + "/api/auth/start?next=%2Fme", {}, jar);
  if (start.status !== 302) throw new Error("auth/start 期望 302，实际 " + start.status);
  const authorizeUrl = new URL(start.headers.get("location"), BASE);
  const state = authorizeUrl.searchParams.get("state");
  const challenge = authorizeUrl.searchParams.get("code_challenge");
  const scope = authorizeUrl.searchParams.get("scope") || "";
  const clientId = authorizeUrl.searchParams.get("client_id") || "";
  const redirectUri = authorizeUrl.searchParams.get("redirect_uri") || "";
  if (!state || !challenge) throw new Error("authorize URL 缺少 state/code_challenge");

  const consent = await request(authorizeUrl.toString(), {}, jar);
  if (consent.status !== 200) throw new Error("授权页期望 200，实际 " + consent.status);
  const consentHtml = await consent.text();
  if (!consentHtml.includes("生态联盟")) throw new Error("授权页未展示应用名");

  const form = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope,
    code_challenge: challenge,
    code_challenge_method: "S256",
    sub,
    decision: "approve",
  });
  const approve = await request(
    BASE + "/mock-xjdao/oauth/approve",
    { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form.toString() },
    jar,
  );
  if (approve.status !== 302) throw new Error("approve 期望 302，实际 " + approve.status);
  const callbackUrl = new URL(approve.headers.get("location"), BASE);
  if (!callbackUrl.searchParams.get("code")) throw new Error("approve 未回传 code");

  const callback = await request(callbackUrl.toString(), {}, jar);
  if (callback.status !== 302) throw new Error("callback 期望 302，实际 " + callback.status + " " + (await callback.text()).slice(0, 120));

  const me = await request(BASE + "/api/me", {}, jar);
  const meJson = await jsonBody(me);
  if (me.status !== 200 || !meJson?.ok) throw new Error("/api/me 期望 200 ok，实际 " + me.status);
  if (!meJson.data?.handle) throw new Error("/api/me data.handle 为空");
  return { jar, me: meJson.data };
}

function readDb() {
  if (REMOTE_STATE) {
    if (!stateCache) throw new Error("云端状态尚未加载，请先 await refreshState()");
    return stateCache;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}
function writeDb(db) {
  if (REMOTE_STATE) return;
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

/** 测试夹具：保证 mock 钱包余额充足（重复跑脚本不会因余额耗尽失败） */
async function ensureWallet(sub = "aaron", balance = 10000) {
  if (REMOTE_STATE) {
    const url =
      BASE + "/api/probe?act=faucet&key=" + encodeURIComponent(STATE_KEY) +
      "&sub=" + encodeURIComponent(sub) + "&balance=" + balance;
    const res = await fetch(url);
    if (res.status !== 200) throw new Error("云端充值失败 " + res.status);
    await refreshState();
    return;
  }
  const db = readDb();
  const wallet = db.mock.wallets.find((w) => w.sub === sub);
  if (wallet) {
    wallet.balance = Math.max(wallet.balance, balance);
    wallet.updatedAt = Date.now();
  } else {
    db.mock.wallets.push({ sub, balance, updatedAt: Date.now() });
  }
  const user = db.mock.users.find((u) => u.sub === sub);
  if (user) user.riceBalance = wallet ? wallet.balance : balance;
  writeDb(db);
}

async function followCheckoutAndPay(jar, checkoutUrl) {
  const page = await request(checkoutUrl, {}, jar);
  if (page.status !== 200) throw new Error("收银台页期望 200，实际 " + page.status);
  const html = await page.text();
  if (!html.includes("模拟收银台")) throw new Error("收银台页缺少模拟环境标识");
  const confirm = await request(checkoutUrl + (checkoutUrl.includes("?") ? "&" : "?") + "confirm=1", { method: "POST" }, jar);
  if (confirm.status !== 302) throw new Error("确认支付期望 302，实际 " + confirm.status);
  return new URL(confirm.headers.get("location"), BASE);
}

async function main() {
  // ---------- 1. health ----------
  try {
    const res = await request(BASE + "/api/health");
    const body = await jsonBody(res);
    if (res.status !== 200 || body?.ok !== true) throw new Error("health 返回 " + res.status + " " + JSON.stringify(body));
    ok(1, "health", "mode=" + body.mode);
  } catch (e) {
    bad(1, "health", e.message);
  }

  // ---------- 2. D1 login ----------
  let session = null;
  try {
    session = await loginAs("aaron");
    if (session.me.sub !== "aaron") throw new Error("sub 期望 aaron，实际 " + session.me.sub);
    ok(2, "D1 login", "handle=" + session.me.handle + ", sub=" + session.me.sub);
  } catch (e) {
    bad(2, "D1 login", e.message);
  }

  // ---------- 3. D1 negative ----------
  try {
    const jar = new CookieJar();
    const start = await request(BASE + "/api/auth/start?next=%2Fme", {}, jar);
    if (start.status !== 302) throw new Error("auth/start 期望 302");
    const authorizeUrl = new URL(start.headers.get("location"), BASE);
    const forgeUrl = new URL(BASE + "/api/auth/xjdao/callback");
    forgeUrl.searchParams.set("code", "forged-code");
    forgeUrl.searchParams.set("state", "not-the-real-state");
    const cb = await request(forgeUrl.toString(), {}, jar);
    if (cb.status !== 302) throw new Error("错误 state 期望 302，实际 " + cb.status);
    const loc = cb.headers.get("location") || "";
    if (!loc.includes("auth_error=")) throw new Error("错误 state 未回 auth_error，location=" + loc);
    const me = await request(BASE + "/api/me", {}, jar);
    if (me.status !== 401) throw new Error("错误 state 后 /api/me 期望 401，实际 " + me.status);
    ok(3, "D1 negative", "auth_error + 401");
  } catch (e) {
    bad(3, "D1 negative", e.message);
  }

  // ---------- 4. D2 pay ----------
  let paidOrder = null;
  try {
    if (!session) throw new Error("前置登录失败，跳过支付");
    await ensureWallet("aaron", 10000);
    const jar = session.jar;
    const productsRes = await request(BASE + "/api/products?cat3=" + encodeURIComponent("西红柿"));
    const products = (await jsonBody(productsRes))?.data?.items ?? [];
    if (products.length === 0) throw new Error("西红柿目录没有商品");
    const tomato = products.find((p) => p.priceCents === 1280) || products[0];
    const items = [{ productId: tomato.id, qty: 2 }];

    // M1：未勾选协议不得下单
    const noAgree = await request(
      BASE + "/api/checkout",
      { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items, payWith: "rice" }) },
      jar,
    );
    if (noAgree.status !== 422) throw new Error("未勾选协议期望 422，实际 " + noAgree.status);

    const checkout = await request(
      BASE + "/api/checkout",
      { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items, payWith: "rice", agreed: true }) },
      jar,
    );
    const checkoutJson = await jsonBody(checkout);
    if (checkout.status !== 200 || !checkoutJson?.ok) throw new Error("checkout 失败 " + checkout.status + " " + JSON.stringify(checkoutJson));
    const orderId = checkoutJson.data.orderId;
    const redirectUrl = checkoutJson.data.redirectUrl;

    const returnUrl = await followCheckoutAndPay(jar, redirectUrl);
    if (!returnUrl.pathname.startsWith("/rice/return")) throw new Error("收银台未跳回 /rice/return，实际 " + returnUrl.pathname);
    const riceReturn = await request(returnUrl.toString(), {}, jar);
    if (riceReturn.status !== 302) throw new Error("/rice/return 期望 302，实际 " + riceReturn.status);

    const orderRes = await request(BASE + "/api/orders/" + encodeURIComponent(orderId), {}, jar);
    const orderJson = await jsonBody(orderRes);
    if (orderRes.status !== 200 || !orderJson?.ok) throw new Error("订单接口失败 " + orderRes.status);
    const d = orderJson.data;
    if (d.status !== "paid") throw new Error("订单状态期望 paid，实际 " + d.status);
    if (!d.transactionId) throw new Error("transactionId 为空");
    if (!/^\d+$/.test(String(d.amountRice))) throw new Error("amountRice 必须是字符串整数，实际 " + JSON.stringify(d.amountRice));
    if (d.status === "paid" && d.deliveryCount !== 1) throw new Error("首次支付交付次数期望 1，实际 " + d.deliveryCount);
    paidOrder = { orderId, amountRice: d.amountRice, transactionId: d.transactionId };
    ok(4, "D2 pay", "order=" + orderId + ", amountRice=" + d.amountRice);
  } catch (e) {
    bad(4, "D2 pay", e.message);
  }

  // ---------- 5. D2 idempotent ----------
  try {
    if (!paidOrder) throw new Error("前置支付失败，跳过幂等");
    const jar = session.jar;
    for (let i = 0; i < 3; i += 1) {
      const returnUrl = await returnUrlFor(paidOrder.orderId);
      const res = await request(returnUrl, {}, jar);
      if (res.status !== 302) throw new Error("第 " + (i + 1) + " 次回跳期望 302，实际 " + res.status);
    }
    const orderRes = await request(BASE + "/api/orders/" + encodeURIComponent(paidOrder.orderId), {}, jar);
    const d = (await jsonBody(orderRes))?.data;
    if (d.status !== "paid") throw new Error("刷新后状态期望 paid，实际 " + d.status);
    if (d.deliveryCount !== 1) throw new Error("刷新 3 次后交付次数期望 1，实际 " + d.deliveryCount);
    await refreshState();
    const db = readDb();
    const deliveries = db.deliveries.filter((x) => x.orderId === paidOrder.orderId).length;
    if (deliveries !== 1) throw new Error("db 中交付记录期望 1，实际 " + deliveries);
    ok(5, "D2 idempotent", "deliveryCount=1");
  } catch (e) {
    bad(5, "D2 idempotent", e.message);
  }

  // ---------- 6. D2 negative (金额被篡改，不得交付) ----------
  try {
    if (!session) throw new Error("前置登录失败，跳过负例");
    await ensureWallet("aaron", 10000);
    const jar = session.jar;
    const checkout = await request(
      BASE + "/api/checkout",
      { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: [{ productId: "p001", qty: 1 }], payWith: "rice", agreed: true }) },
      jar,
    );
    const checkoutJson = await jsonBody(checkout);
    if (checkout.status !== 200 || !checkoutJson?.ok) throw new Error("负例下单失败 " + checkout.status + " " + JSON.stringify(checkoutJson));
    const orderId = checkoutJson.data.orderId;
    await refreshState();
    const dbBefore = readDb();
    const attempt = dbBefore.paymentAttempts.filter((a) => a.orderId === orderId).sort((a, b) => b.createdAt - a.createdAt)[0];
    if (!attempt?.ricePaymentId) throw new Error("负例支付单未落库");

    await followCheckoutAndPay(jar, checkoutJson.data.redirectUrl);

    await refreshState();
    const db = readDb();
    const target = db.paymentAttempts.find((a) => a.id === attempt.id);
    if (!target) throw new Error("负例支付单丢失");
    if (REMOTE_STATE) {
      const tamperUrl =
        BASE + "/api/probe?act=tamper&key=" + encodeURIComponent(STATE_KEY) +
        "&attemptId=" + encodeURIComponent(attempt.id) + "&amountRice=999999";
      const tr = await fetch(tamperUrl);
      const tj = await tr.json().catch(() => null);
      if (tr.status !== 200 || !tj?.tampered) throw new Error("云端篡改支付单失败 " + tr.status);
      await refreshState();
    } else {
      target.amountRice = "999999";
      writeDb(db);
    }

    const res = await request(BASE + "/rice/return?rice_order_id=" + encodeURIComponent(attempt.ricePaymentId), {}, jar);
    if (res.status !== 302) throw new Error("/rice/return 期望 302，实际 " + res.status);
    const loc = res.headers.get("location") || "";
    if (!loc.includes("rice=verify_failed")) throw new Error("期望回跳 rice=verify_failed，实际 " + loc);

    const orderRes = await request(BASE + "/api/orders/" + encodeURIComponent(orderId), {}, jar);
    const d = (await jsonBody(orderRes))?.data;
    if (d.status === "paid") throw new Error("金额被篡改后订单不得变为 paid");
    if (d.verifyStatus !== "verify_failed") throw new Error("期望 verifyStatus=verify_failed，实际 " + d.verifyStatus);
    ok(6, "D2 negative", "verify_failed, order=" + d.status);
  } catch (e) {
    bad(6, "D2 negative", e.message);
  }

  // ---------- 7. D3 publish ----------
  try {
    if (!session) throw new Error("前置登录失败，跳过发帖");
    const jar = session.jar;
    const first = await request(
      BASE + "/api/activities/a1/publish",
      { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ next: "/" }) },
      jar,
    );
    const firstJson = await jsonBody(first);
    if (first.status !== 200 || !firstJson?.ok) throw new Error("发布失败 " + first.status + " " + JSON.stringify(firstJson));
    const uri = firstJson.data.uri;
    if (!uri) throw new Error("publish 未返回 uri");

    const second = await request(
      BASE + "/api/activities/a1/publish",
      { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ next: "/" }) },
      jar,
    );
    const secondJson = await jsonBody(second);
    if (!secondJson?.ok) throw new Error("重复发布失败 " + JSON.stringify(secondJson));
    if (secondJson.data.uri !== uri) throw new Error("重复发布应返回同一 uri，实际 " + secondJson.data.uri);

    const feed = await request(BASE + "/mock-xjdao/feed?post=" + encodeURIComponent(uri));
    const feedHtml = await feed.text();
    if (feed.status !== 200) throw new Error("feed 页期望 200，实际 " + feed.status);
    if (!feedHtml.includes(uri)) throw new Error("feed 页未展示刚同步的帖子");
    await refreshState();
    const db = readDb();
    const sameUriPosts = (db.mock?.posts ?? []).filter((p) => p.uri === uri).length;
    if (sameUriPosts !== 1) throw new Error("mock 帖子库中该 uri 期望 1 条，实际 " + sameUriPosts);
    ok(7, "D3 publish", "uri=" + uri);
  } catch (e) {
    bad(7, "D3 publish", e.message);
  }
}

async function returnUrlFor(orderId) {
  // 需要 ricePaymentId：从数据库反查（与真实回跳参数一致）
  await refreshState();
  const db = readDb();
  const attempt = db.paymentAttempts
    .filter((a) => a.orderId === orderId)
    .sort((a, b) => b.createdAt - a.createdAt)[0];
  if (!attempt?.ricePaymentId) throw new Error("未找到支付单映射");
  return BASE + "/rice/return?rice_order_id=" + encodeURIComponent(attempt.ricePaymentId);
}

try {
  await main();
} catch (e) {
  fail += 1;
  failures.push("unexpected: " + (e?.stack || String(e)));
  console.log("FAIL 0/7 unexpected: " + (e?.message || String(e)));
}

const elapsed = ((Date.now() - T0) / 1000).toFixed(1);
const total = pass + fail >= 7 ? 7 : pass + fail;
console.log("SUMMARY " + pass + "/7 PASS in " + elapsed + "s");
if (fail > 0) {
  console.log("FAILURES:\n- " + failures.join("\n- "));
  process.exit(1);
}
process.exit(0);
