#!/usr/bin/env node
/**
 * 浏览器端到端自检（可选 QA，不属于 7 case 验收脚本）：
 * 用 Edge headless + CDP 真实点一遍 D1/D2/D3，并收集控制台未捕获异常。
 *
 * 前置：
 *   1) 站点已启动 http://127.0.0.1:3000
 *   2) 启动带调试端口的 Edge：
 *      msedge --headless=new --disable-gpu --remote-debugging-port=9222 --user-data-dir=<tmp> about:blank
 * 运行：node scripts/browser-e2e.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CDP_HTTP = process.argv[2] || "http://127.0.0.1:9222";
const APP = (process.argv[3] || "http://127.0.0.1:3000").replace(/\/$/, "");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DB_FILE = process.env.DB_FILE || (APP.includes(":3001") ? "db.evo.json" : "db.json");
const DB_PATH = path.join(ROOT, "data", DB_FILE);

function ensureWallet(sub, balance) {
  try {
    const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
    const wallet = db.mock.wallets.find((w) => w.sub === sub);
    if (wallet) {
      wallet.balance = Math.max(wallet.balance, balance);
      wallet.updatedAt = Date.now();
    } else {
      db.mock.wallets.push({ sub, balance, updatedAt: Date.now() });
    }
    const user = db.mock.users.find((u) => u.sub === sub);
    if (user) user.riceBalance = wallet ? wallet.balance : balance;
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (e) {
    console.log("warn: 钱包夹具写入失败 " + (e?.message || e));
  }
}
const SHOT_DIR = path.join(ROOT, ".qa");
fs.mkdirSync(SHOT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    ws.onmessage = (ev) => {
      const msg = JSON.parse(typeof ev.data === "string" ? ev.data : String(ev.data));
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message));
        else p.resolve(msg.result);
        return;
      }
      const list = this.handlers.get(msg.method) || [];
      for (const fn of list) fn(msg.params);
      this.capture(msg);
    };
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = () => reject(new Error("ws error"));
    });
    return new CDP(ws);
  }
  capture(msg) {
    if (msg.method === "Runtime.exceptionThrown") {
      const d = msg.params?.exceptionDetails;
      this.pageErrors.push((d?.exception?.description || d?.text || "unknown exception").slice(0, 400));
    }
    if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
      const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
      if (/favicon|DevTools/i.test(text)) return;
      this.consoleErrors.push(text.slice(0, 400));
    }
    if (msg.method === "Log.entryAdded" && msg.params?.entry?.level === "error") {
      const text = String(msg.params.entry.text || "");
      // /api/me 在未登录时按契约返回 401，浏览器会记一条网络 error，属预期，不计入控制台异常
      if (/favicon|DevTools/i.test(text) || /401 \(Unauthorized\)/.test(text)) return;
      this.consoleErrors.push(text.slice(0, 400));
    }
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function getPageTarget() {
  const list = await fetch(CDP_HTTP + "/json/list").then((r) => r.json());
  const page = list.find((t) => t.type === "page");
  if (!page) throw new Error("没有可用的 page target");
  return page;
}

let pass = 0;
let fail = 0;
function step(ok, name, detail) {
  if (ok) {
    pass += 1;
    console.log("PASS " + name + (detail ? " (" + detail + ")" : ""));
  } else {
    fail += 1;
    console.log("FAIL " + name + (detail ? ": " + detail : ""));
  }
}

const cdp = await CDP.connect((await getPageTarget()).webSocketDebuggerUrl);
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Log.enable");
await cdp.send("Network.enable");
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });

async function evalJs(expression, awaitPromise = false) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise });
  if (r.exceptionDetails) {
    throw new Error("evaluate 异常: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  }
  return r.result?.value;
}
async function bodyText() {
  return (await evalJs("document.body ? document.body.innerText : ''")) || "";
}
async function waitFor(expr, label, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    let v = false;
    try { v = await evalJs(expr); } catch { v = false; }
    if (v) return v;
    await sleep(200);
  }
  throw new Error("等待超时: " + label);
}
async function waitText(text, label, timeout = 20000) {
  await waitFor("document.body && document.body.innerText.includes(" + JSON.stringify(text) + ")", label || ("文本 " + text), timeout);
}
async function waitUrl(part, label, timeout = 25000) {
  await waitFor("location.href.includes(" + JSON.stringify(part) + ")", label || ("URL " + part), timeout);
}
async function navigate(url, waitTexts = []) {
  await cdp.send("Page.navigate", { url });
  await waitFor("document.readyState === 'complete'", "load " + url, 30000);
  for (const t of waitTexts) await waitText(t, "页面文本 " + t);
}
async function clickByText(text, selector = "a,button") {
  const expr = "(() => { const els = [...document.querySelectorAll(" + JSON.stringify(selector) + ")]; const el = els.find((e) => e.textContent && e.textContent.replace(/\\s+/g, ' ').trim().includes(" + JSON.stringify(text) + ")); if (!el) return 'NOT_FOUND'; el.click(); return 'CLICKED'; })()";
  const r = await evalJs(expr);
  if (r !== "CLICKED") throw new Error("找不到可点击元素: " + text + " (" + r + ")");
}
async function clickSelector(selector) {
  const r = await evalJs("(() => { const el = document.querySelector(" + JSON.stringify(selector) + "); if (!el) return 'NOT_FOUND'; el.click(); return 'CLICKED'; })()");
  if (r !== "CLICKED") throw new Error("找不到: " + selector);
}
async function screenshot(name) {
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  const file = path.join(SHOT_DIR, name);
  fs.writeFileSync(file, Buffer.from(data, "base64"));
  return file;
}

async function loginD1() {
  await navigate(APP + "/", ["生态联盟"]);
  await clickByText("乡建DAO 登录");
  await waitUrl("/mock-xjdao/oauth/authorize", "授权页");
  await waitText("生态联盟（演示）");
  await waitText("同意授权");
  const scopeText = await bodyText();
  if (!scopeText.includes("posts:write")) throw new Error("授权页未展示 posts:write scope");
  await clickSelector("button[value=approve]");
  // 登录后回到发起登录的页面（首页），页头应显示 handle
  await waitText("aaron.dali", "页头 handle", 30000);
  const homeUrl = await evalJs("location.pathname");
  if (homeUrl !== "/") throw new Error("登录后未回到站点首页，实际 " + homeUrl);
  await navigate(APP + "/me", ["身份信息"]);
  const meText = await bodyText();
  if (!meText.includes("sub")) throw new Error("/me 未显示 sub");
  if (!meText.includes("乡建DAO")) throw new Error("/me 未显示登录方式");
}

try {
  // 每次运行前清掉浏览器 cookie / localStorage，保证从「未登录」开始
  ensureWallet("aaron", 10000);
  await cdp.send("Network.clearBrowserCookies");
  await navigate(APP + "/", ["生态联盟"]);
  await evalJs("localStorage.clear()");
  await screenshot("e2e-home.png");
  await loginD1();
  step(true, "D1 登录走通", "handle=aaron.dali");

  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor("document.readyState === 'complete'", "reload");
  await waitText("aaron.dali");
  step(true, "D1 刷新不掉线");

  await navigate(APP + "/me", ["aaron.dali"]);
  await clickByText("退出登录", "button");
  await waitText("乡建DAO 登录");
  await navigate(APP + "/me", ["当前未登录"]);
  step(true, "D1 退出后回到未登录");

  await loginD1();
  await navigate(APP + "/", ["联盟动态"]);
  await clickByText("西红柿", "button");
  await waitUrl("/category/", "进入西红柿分类页");
  await waitText("露天西红柿");
  await evalJs("(() => { const btns = [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('加入购物车')); if (!btns[0]) return 'NO_BTN'; btns[0].click(); btns[0].click(); return 'OK'; })()");
  await sleep(500);
  await clickByText("购物车", "a");
  await waitUrl("/cart", "进入购物车");
  await waitText("37.60");
  const cartText = await bodyText();
  if (!cartText.includes("376 稻米")) throw new Error("购物车未显示 376 稻米（含运费）");
  step(true, "D2 加购与小计正确", "¥25.60 + 运费 → ¥37.60 / 376 稻米");

  await clickByText("去结算", "a");
  await waitUrl("/checkout", "进入结算");
  await waitText("376 稻米");
  await screenshot("e2e-checkout.png");
  // 勾选协议后点「稻米支付」提交（页面上还有同名的支付方式选择按钮，需精确匹配提交按钮）
  const agreedClick = await evalJs("(() => { const cb = document.querySelector('input[type=checkbox]'); if (!cb) return 'NO'; cb.click(); return 'OK'; })()");
  if (agreedClick !== "OK") throw new Error("结算页未找到协议勾选框");
  await sleep(300);
  const submitClick = await evalJs("(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === '稻米支付'); if (!b) return 'NO'; b.click(); return 'OK'; })()");
  if (submitClick !== "OK") throw new Error("未找到稻米支付提交按钮");
  await waitUrl("/point-checkout/", "跳到收银台");
  await waitText("模拟收银台");
  await clickByText("确认支付", "button");
  await waitUrl("/order/", "回到订单页");
  await waitText("支付成功");
  const orderText = await bodyText();
  if (!orderText.includes("交付次数：1")) throw new Error("订单页交付次数不是 1: " + orderText.slice(0, 200));
  await screenshot("e2e-order.png");
  step(true, "D2 支付成功并交付 1 次");

  for (let i = 0; i < 3; i += 1) {
    await cdp.send("Page.reload", { ignoreCache: true });
    await waitFor("document.readyState === 'complete'", "reload order");
    await waitText("支付成功");
    const t = await bodyText();
    if (!t.includes("交付次数：1")) throw new Error("第 " + (i + 1) + " 次刷新后交付次数不为 1");
  }
  step(true, "D2 刷新 3 次仍只交付 1 次");

  await navigate(APP + "/", ["联盟动态"]);
  // 联盟动态是主宣传图轮播的独立一页：先点入口翻到该页，再执行发布
  await sleep(600);
  const openedNews = await evalJs("(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('联盟动态')); if (!b) return 'NO'; b.click(); return 'OK'; })()");
  if (openedNews !== "OK") throw new Error("未找到联盟动态轮播入口");
  await waitFor(
    "(() => { const btns = [...document.querySelectorAll('button')]; return btns.some((b) => b.textContent.includes('发布到 乡建DAO')) || document.body.innerText.includes('已同步 · 查看帖子'); })()",
    "联盟动态页操作"
  );
  const publishExpr = "(() => { const btns = [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('发布到 乡建DAO')); if (!btns.length) return 'NONE'; btns[0].click(); return 'CLICKED'; })()";
  const clicked = await evalJs(publishExpr);
  if (clicked === "CLICKED") {
    await waitText("已同步 · 查看帖子", "发布完成", 30000);
  } else {
    await waitText("已同步 · 查看帖子", "已有同步帖子", 10000);
  }
  const postHref = await evalJs("(() => { const a = [...document.querySelectorAll('a')].find((x) => x.textContent.includes('查看帖子')); return a ? a.href : ''; })()");
  if (!postHref) throw new Error("未找到帖子链接");
  await navigate(postHref, ["乡建DAO 帖子流"]);
  const feedText = await bodyText();
  if (!feedText.includes("冬储菜") && !feedText.includes("开放日") && !feedText.includes("测评")) {
    throw new Error("feed 页没有看到刚同步的活动正文");
  }
  await screenshot("e2e-feed.png");
  step(true, "D3 发布到 xjdao 并能在 feed 看到");

  await navigate(APP + "/me", ["aaron.dali"]);
  await screenshot("e2e-me.png");
  const errors = [...cdp.pageErrors, ...cdp.consoleErrors].filter(Boolean);
  if (errors.length > 0) {
    step(false, "页面无未捕获异常", errors.slice(0, 5).join(" | "));
  } else {
    step(true, "页面无未捕获异常", "console/page errors = 0");
  }
} catch (e) {
  step(false, "浏览器 E2E 中断", e?.message || String(e));
  try { await screenshot("e2e-failure.png"); } catch {}
} finally {
  const errors = [...cdp.pageErrors, ...cdp.consoleErrors];
  console.log("BROWSER SUMMARY " + pass + " PASS / " + fail + " FAIL; console errors=" + errors.length);
  if (errors.length) console.log("ERRORS:\n- " + errors.slice(0, 10).join("\n- "));
  cdp.close();
  process.exit(fail > 0 ? 1 : 0);
}
