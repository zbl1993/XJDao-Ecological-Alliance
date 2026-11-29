#!/usr/bin/env node
/**
 * 开发线 ROADMAP M1~M8 验收脚本
 * 用法：node scripts/verify-roadmap.mjs [http://127.0.0.1:3001]
 * 与 verify-demo.mjs（三演示 7 case）分开：这里只验 ROADMAP 里程碑。
 */
const BASE = (process.argv[2] || process.env.APP_BASE_URL || "http://127.0.0.1:3001").replace(/\/$/, "");
let pass = 0;
let fail = 0;

class CookieJar {
  constructor() { this.cookies = new Map(); }
  absorb(res) {
    const list = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
    for (const raw of list) {
      const pair = String(raw).split(";")[0];
      const idx = pair.indexOf("=");
      if (idx > 0) this.cookies.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    }
  }
  header() { return Array.from(this.cookies.entries()).map(([k, v]) => k + "=" + v).join("; "); }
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
async function get(path, jar) {
  const res = await request(BASE + path, {}, jar);
  return { status: res.status, text: await res.text() };
}
async function getJson(path, jar) {
  const res = await request(BASE + path, {}, jar);
  return { status: res.status, json: await res.json().catch(() => null) };
}
async function postJson(path, body, jar) {
  const res = await request(BASE + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, jar);
  return { status: res.status, json: await res.json().catch(() => null) };
}
function check(ok, name, detail) {
  if (ok) { pass += 1; console.log("PASS " + name + (detail ? " (" + detail + ")" : "")); }
  else { fail += 1; console.log("FAIL " + name + (detail ? ": " + detail : "")); }
}

async function loginAs(sub = "aaron") {
  const jar = new CookieJar();
  const start = await request(BASE + "/api/auth/start?next=%2Fme", {}, jar);
  if (start.status !== 302) throw new Error("auth/start status " + start.status);
  const authorizeUrl = new URL(start.headers.get("location"), BASE);
  const form = new URLSearchParams({
    client_id: authorizeUrl.searchParams.get("client_id") || "",
    redirect_uri: authorizeUrl.searchParams.get("redirect_uri") || "",
    state: authorizeUrl.searchParams.get("state") || "",
    scope: authorizeUrl.searchParams.get("scope") || "",
    code_challenge: authorizeUrl.searchParams.get("code_challenge") || "",
    code_challenge_method: "S256",
    sub,
    decision: "approve",
  });
  const approve = await request(BASE + "/mock-xjdao/oauth/approve", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  }, jar);
  if (approve.status !== 302) throw new Error("approve status " + approve.status);
  const callback = await request(new URL(approve.headers.get("location"), BASE).toString(), {}, jar);
  if (callback.status !== 302) throw new Error("callback status " + callback.status);
  const me = await getJson("/api/me", jar);
  if (me.status !== 200) throw new Error("/api/me status " + me.status);
  return jar;
}

async function main() {
  // ---------- M1 合规四页 + 协议勾选 ----------
  try {
    const docs = [
      ["/legal/terms", "用户协议"],
      ["/legal/privacy", "隐私政策"],
      ["/legal/trade", "交易规则"],
      ["/legal/rules", "排序指标定义（五因子）"],
      ["/about", "关于联盟"],
    ];
    const results = [];
    for (const [path, marker] of docs) {
      const r = await get(path);
      results.push(r.status === 200 && r.text.includes(marker));
    }
    check(results.every(Boolean), "M1 合规四页 + /about 可访问");
    const home = await get("/");
    check(home.text.includes("用户协议") && home.text.includes("隐私政策") && home.text.includes("交易规则"), "M1 页脚协议链接");
    const jar = await loginAs();
    const noAgree = await postJson("/api/checkout", { items: [{ productId: "p007", qty: 1 }], payWith: "rice" }, jar);
    check(noAgree.status === 422 && noAgree.json?.error?.code === "agreement_required", "M1 未勾选协议不能提交", "status=" + noAgree.status);
    const agreed = await postJson("/api/checkout", { items: [{ productId: "p007", qty: 1 }], payWith: "rice", agreed: true }, jar);
    check(agreed.status === 200 && Boolean(agreed.json?.data?.orderId), "M1 勾选协议后可提交");
    const order = agreed.json?.data?.orderId ? (await getJson("/api/orders/" + agreed.json.data.orderId, jar)).json : null;
    check(Boolean(order?.data?.order?.agreementVersion), "M1 协议版本写入订单", order?.data?.order?.agreementVersion);
  } catch (e) {
    check(false, "M1", e.message);
  }

  // ---------- M2 双市场 + 认证闸门 ----------
  try {
    const ecoFarms = await getJson("/api/farms?market=eco");
    const ruralFarms = await getJson("/api/farms?market=rural");
    const ecoIds = (ecoFarms.json?.data?.items ?? []).map((f) => f.id);
    const ruralIds = (ruralFarms.json?.data?.items ?? []).map((f) => f.id);
    check(!ecoIds.includes("farm5"), "M2 无证农场不出现在生态市场", "eco=" + ecoIds.join(","));
    check(ruralIds.length === 1 && ruralIds[0] === "farm5", "M2 无证农场只出现在农家市场", "rural=" + ruralIds.join(","));
    const ruralVeg = await getJson("/api/catalog?cat1=" + encodeURIComponent("蔬菜菌菇") + "&market=rural");
    check((ruralVeg.json?.data?.sections ?? []).length === 0, "M2 农家市场无供给的分类不渲染");
    const ruralHome = await get("/?market=rural&switched=1");
    check(ruralHome.text.includes("彝乡果园"), "M2 切换农家市场后数据生效");
    const ruralTomato = await get("/category/" + encodeURIComponent("西红柿") + "?market=rural");
    check(ruralTomato.text.includes("暂无供给"), "M2 切换市场无供给提示");
    const ruralCsa = await get("/csa?market=rural");
    check(ruralCsa.text.includes("CSA 份额只对持有效认证的生态农场开放"), "M2 农家市场不提供 CSA 份额");
    const ecoApple = await getJson("/api/products?cat3=" + encodeURIComponent("苹果") + "&market=eco");
    const ruralApple = await getJson("/api/products?cat3=" + encodeURIComponent("苹果") + "&market=rural");
    check((ecoApple.json?.data?.items ?? []).length === 0 && (ruralApple.json?.data?.items ?? []).length === 1, "M2 商品按农场市场隔离");
  } catch (e) {
    check(false, "M2", e.message);
  }

  // ---------- M3 P4b 份额详情 + 配送日历 + 份额协议 ----------
  try {
    const sharePage = await get("/shares/s1");
    check(
      sharePage.status === 200 && sharePage.text.includes("季度蔬菜综合份额") && sharePage.text.includes("配送日历"),
      "M3 份额详情页可访问（含配送日历）",
    );
    const shopPage = await get("/shop/farm1");
    check(shopPage.text.includes("/shares/s1"), "M3 从 P4 可进份额详情");
    const ruralShare = await get("/shares/s1?market=rural");
    check(ruralShare.text.includes("农家市场不提供 CSA 份额"), "M3 农家市场不开放份额购买");
    const jar = await loginAs();
    const noShareAgree = await postJson(
      "/api/checkout",
      { items: [{ productId: "s1", qty: 1 }], payWith: "rice", agreed: true },
      jar,
    );
    check(noShareAgree.status === 422 && noShareAgree.json?.error?.code === "share_agreement_required", "M3 未勾选份额协议不能提交份额订单");
    const shareOrder = await postJson(
      "/api/checkout",
      { items: [{ productId: "s1", qty: 1 }], payWith: "rice", agreed: true, shareAgreed: true },
      jar,
    );
    const orderId = shareOrder.json?.data?.orderId;
    check(shareOrder.status === 200 && Boolean(orderId), "M3 勾选份额协议后可提交份额订单");
    const detail = orderId ? (await getJson("/api/orders/" + orderId, jar)).json : null;
    check(detail?.data?.amountRice === "3980", "M3 份额金额按服务端计算（3980 稻米）", "amountRice=" + (detail?.data?.amountRice ?? "?"));
    check(detail?.data?.order?.items?.[0]?.kind === "share", "M3 订单行标记为份额");
    check(Boolean(detail?.data?.order?.shareAgreementVersion), "M3 份额协议版本写入订单", detail?.data?.order?.shareAgreementVersion);
  } catch (e) {
    check(false, "M3", e.message);
  }

  // ---------- M4 P6 搜索 + 别名容错 ----------
  try {
    const tomato = await get("/search?q=" + encodeURIComponent("番茄"));
    check(tomato.status === 200 && tomato.text.includes("露天西红柿"), "M4 别名容错：搜「番茄」出西红柿");
    check(tomato.text.includes("商品（") || tomato.text.includes("目录（"), "M4 搜索结果分组（商品/店铺/目录）");
    const potato = await get("/search?q=" + encodeURIComponent("马铃薯"));
    check(potato.text.includes("高山土豆"), "M4 别名容错：搜「马铃薯」出土豆");
    const ruralTomato = await get("/search?q=" + encodeURIComponent("番茄") + "&market=rural");
    check(ruralTomato.text.includes("另一市场"), "M4 另一市场命中提示");
    const apple = await get("/search?q=" + encodeURIComponent("苹果") + "&market=rural");
    check(apple.text.includes("彝乡苹果"), "M4 搜索按当前市场过滤");
  } catch (e) {
    check(false, "M4", e.message);
  }

  console.log("SKIP M5~M8（尚未实现）");
}

try {
  await main();
} catch (e) {
  fail += 1;
  console.log("FAIL unexpected: " + (e?.stack || e));
}
console.log("ROADMAP SUMMARY " + pass + " PASS / " + fail + " FAIL");
process.exit(fail > 0 ? 1 : 0);
