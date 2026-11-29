#!/usr/bin/env node
/**
 * 开发线 ROADMAP M1~M8 验收脚本
 * 用法：node scripts/verify-roadmap.mjs [http://127.0.0.1:3001]
 * 与 verify-demo.mjs（三演示 7 case）分开：这里只验 ROADMAP 里程碑。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.argv[2] || process.env.APP_BASE_URL || "http://127.0.0.1:3001").replace(/\/$/, "");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DB_FILE = process.env.DB_FILE || (BASE.includes(":3001") ? "db.evo.json" : "db.json");
const DB_PATH = path.join(ROOT, "data", DB_FILE);

function mutateDb(fn) {
  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  fn(db);
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

function ensureWallet(sub = "aaron", balance = 20000) {
  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  const wallet = db.mock.wallets.find((w) => w.sub === sub);
  if (wallet) wallet.balance = Math.max(wallet.balance, balance);
  else db.mock.wallets.push({ sub, balance, updatedAt: Date.now() });
  const user = db.mock.users.find((u) => u.sub === sub);
  if (user) user.riceBalance = wallet ? wallet.balance : balance;
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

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
async function postForm(path, formData, jar) {
  const res = await request(BASE + path, { method: "POST", body: formData }, jar);
  return { status: res.status, json: await res.json().catch(() => null), text: "" };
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
    check(ruralIds.includes("farm5") && ruralIds.length > 1 && ruralIds.every((id) => !ecoIds.includes(id)), "M2 无证农场只出现在农家市场", "rural=" + ruralIds.length + " farms");
    const ruralVeg = await getJson("/api/catalog?cat1=" + encodeURIComponent("蔬菜菌菇") + "&market=rural");
    check((ruralVeg.json?.data?.sections ?? []).length > 0, "M2 农家市场按供给渲染分类");
    const ruralHome = await get("/?market=rural&switched=1");
    check(ruralHome.text.includes("彝乡果园"), "M2 切换农家市场后数据生效");
    const ruralTomato = await get("/category/" + encodeURIComponent("西红柿") + "?market=rural");
    check(ruralTomato.text.includes("暂无供给"), "M2 切换市场无供给提示");
    const ruralCsa = await get("/csa?market=rural");
    check(ruralCsa.text.includes("CSA 份额只对持有效认证的生态农场开放"), "M2 农家市场不提供 CSA 份额");
    const ecoApple = await getJson("/api/products?cat3=" + encodeURIComponent("苹果") + "&market=eco");
    const ruralApple = await getJson("/api/products?cat3=" + encodeURIComponent("苹果") + "&market=rural");
    check((ecoApple.json?.data?.items ?? []).length === 0 && (ruralApple.json?.data?.items ?? []).length >= 1, "M2 商品按农场市场隔离");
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

  // ---------- M5 P7 资质上传 + 审核 + 市场切换 ----------
  try {
    const aaron = await loginAs("aaron");
    const certPage = await get("/me/cert", aaron);
    check(certPage.status === 200 && certPage.text.includes("彝乡果园"), "M5 P7 我的农场资质页可访问");

    const form = new FormData();
    form.append("kind", "alliance");
    form.append("certNo", "EA-TEST-" + Date.now());
    form.append("issuer", "生态联盟");
    form.append("validFrom", "2026-01-01");
    form.append("validTo", "2027-12-31");
    form.append("file", new File([Buffer.from("demo certificate content")], "cert.pdf", { type: "application/pdf" }));
    const upload = await postForm("/api/farms/farm5/certifications", form, aaron);
    check(upload.status === 200 && upload.json?.ok && upload.json?.data?.status === "pending", "M5 资质上传 → 审核中", "request=" + (upload.json?.data?.requestId ?? "?"));
    const requestId = upload.json?.data?.requestId;

    const lisi = await loginAs("lisi");
    const adminPage = await get("/admin/cert", lisi);
    check(adminPage.status === 200 && adminPage.text.includes("彝乡果园"), "M5 运营审核台可见待审申请");
    const review = requestId ? await postJson("/api/admin/cert-requests/" + requestId + "/review", { decision: "approve" }, lisi) : null;
    check(review?.status === 200 && review?.json?.ok, "M5 运营审核通过");

    const denied = await postJson("/api/farms/farm5/market", { market: "eco" }, lisi);
    check(denied.status === 403, "M5 非农场主不能切换市场（权限校验）");

    const switchEco = await postJson("/api/farms/farm5/market", { market: "eco", confirmed: true }, aaron);
    check(switchEco.status === 200 && switchEco.json?.data?.market === "eco", "M5 审核通过后可切换生态市场");
    const ecoFarms = await getJson("/api/farms?market=eco");
    check((ecoFarms.json?.data?.items ?? []).some((f) => f.id === "farm5"), "M5 切换后无证农场出现在生态市场");

    // 还原演示初始状态：把 farm5 切回农家市场（认证保留，供后续演示）
    const revert = await postJson("/api/farms/farm5/market", { market: "rural", confirmed: true }, aaron);
    check(revert.status === 200, "M5 已还原 farm5 至农家市场（演示初始状态）");
  } catch (e) {
    check(false, "M5", e.message);
  }

  // ---------- M6 运费 / 发货 / 物流 / 售后 ----------
  try {
    const aaron = await loginAs("aaron");
    ensureWallet("aaron", 20000);
    const checkout = await postJson("/api/checkout", { items: [{ productId: "p001", qty: 1 }], payWith: "rice", agreed: true }, aaron);
    const orderId = checkout.json?.data?.orderId;
    check(checkout.status === 200 && Boolean(orderId), "M6 下单成功");
    const detail0 = orderId ? (await getJson("/api/orders/" + orderId, aaron)).json : null;
    check((detail0?.data?.shippingFeeCents ?? 0) > 0, "M6 订单含运费（按农场拆单计费）", "fee=" + (detail0?.data?.shippingFeeCents ?? "?"));
    check(
      (detail0?.data?.totalCents ?? 0) === (detail0?.data?.goodsCents ?? 0) + (detail0?.data?.shippingFeeCents ?? 0),
      "M6 应付 = 商品 + 运费",
    );
    check((detail0?.data?.shipping ?? []).length >= 1 && Boolean(detail0?.data?.shipping?.[0]?.farmName), "M6 运费按农场子订单展示");

    // 支付该订单
    const payUrl = checkout.json?.data?.redirectUrl;
    const confirm = await request(payUrl + (payUrl.includes("?") ? "&" : "?") + "confirm=1", { method: "POST" }, aaron);
    if (confirm.status !== 302) throw new Error("确认支付状态 " + confirm.status);
    const back = await request(new URL(confirm.headers.get("location"), BASE).toString(), {}, aaron);
    check(back.status === 302, "M6 支付回跳");
    const paid = (await getJson("/api/orders/" + orderId, aaron)).json;
    check(paid?.data?.status === "paid", "M6 订单已支付");

    const notAdminShip = await postJson("/api/admin/orders/" + orderId + "/ship", { carrier: "x", trackingNo: "123456" }, aaron);
    check(notAdminShip.status === 403, "M6 非运营账号不能发货");
    const lisi = await loginAs("lisi");
    const delay = await postJson("/api/admin/orders/" + orderId + "/ship", { action: "delay", reason: "产区暴雨导致道路中断，预计延迟 1 天" }, lisi);
    check(delay.status === 200 && delay.json?.data?.status === "delayed", "M6 商户可延迟发货并填原因");
    const delayed = (await getJson("/api/orders/" + orderId, aaron)).json;
    check(delayed?.data?.fulfillment?.status === "delayed" && String(delayed?.data?.fulfillment?.delayReason ?? "").includes("暴雨"), "M6 用户端可见延迟发货原因");

    const ship = await postJson("/api/admin/orders/" + orderId + "/ship", { carrier: "顺丰（演示）", trackingNo: "SF1234567890" }, lisi);
    check(ship.status === 200 && ship.json?.data?.status === "shipped", "M6 运营发货成功");
    const shipped = (await getJson("/api/orders/" + orderId, aaron)).json;
    check(shipped?.data?.fulfillment?.status === "shipped" && shipped?.data?.fulfillment?.trackingNo === "SF1234567890", "M6 订单详情显示物流单号");

    const afterSales = await postJson("/api/orders/" + orderId + "/after-sales", { reason: "西红柿到货有两颗破损，申请处理" }, aaron);
    check(afterSales.status === 200 && afterSales.json?.data?.status === "pending", "M6 售后申请提交成功");
    const withAs = (await getJson("/api/orders/" + orderId, aaron)).json;
    check((withAs?.data?.afterSales ?? []).length >= 1, "M6 订单详情显示售后记录");

    const afterSalesId = afterSales.json?.data?.id;
    const asAdmin = await get("/admin/after-sales", lisi);
    check(asAdmin.status === 200 && asAdmin.text.includes("售后处理台"), "M6 售后处理台可访问");
    const asReview = afterSalesId ? await postJson("/api/admin/after-sales/" + afterSalesId + "/review", { decision: "approve", reply: "已受理，48 小时内补发" }, lisi) : null;
    check(asReview?.status === 200 && asReview?.json?.ok, "M6 运营受理售后");
    const withReply = (await getJson("/api/orders/" + orderId, aaron)).json;
    const reviewed = (withReply?.data?.afterSales ?? []).find((r) => r.id === afterSalesId);
    check(reviewed?.status === "approved" && Boolean(reviewed?.reply), "M6 售后受理结果回写订单");
    check(withReply?.data?.fulfillment?.status === "refunding", "M6 受理后退款处理中状态");

    const shop = await get("/shop/farm1");
    check(shop.text.includes("配送与运费") && shop.text.includes("运费模板"), "M6 商品页展示配送与运费信息");
    check(shop.text.includes("用户评价（只读）") && shop.text.includes("会员 小禾"), "P3/P4 商品页展示只读评价");
    check(shop.text.includes("分享Ta的农场") && shop.text.includes("天下为公"), "P4 分享主图入口（含天下为公）");

    const reviewText = "菠菜很新鲜，配送也准时（" + Date.now() + "）";
    const review = await postJson("/api/reviews", { orderId, productId: "p001", rating: 5, text: reviewText }, aaron);
    check(review.status === 200 && review.json?.ok, "评价：已购用户可提交");
    const reviewAgain = await postJson("/api/reviews", { orderId, productId: "p001", rating: 4, text: "重复评价" }, aaron);
    check(reviewAgain.status === 409, "评价：同一商品不能重复评价");
    const shop2 = await get("/shop/farm1");
    check(shop2.text.includes("菠菜很新鲜，配送也准时"), "评价：新评价展示在店铺页");
  } catch (e) {
    check(false, "M6", e.message);
  }

  // ---------- M7 指标字典 + 为什么排这里 ----------
  try {
    const rules = await get("/legal/rules");
    const factors = ["社会贡献度", "产品力", "服务质量", "联盟信用评级", "好评率"];
    check(rules.status === 200 && factors.every((f) => rules.text.includes(f)), "M7 /legal/rules 含五因子指标定义");
    check(rules.text.includes("0.35") && rules.text.includes("0.45") && rules.text.includes("0.30"), "M7 公示权重与公式");
    const shop = await get("/shop/farm1");
    check(shop.text.includes("为什么这家农场排在这里"), "M7 P4 提供「为什么排这里」解释入口");
    check(shop.text.includes("联盟默认分") && shop.text.includes("权重"), "M7 解释含因子值与权重");
    const category = await get("/category/" + encodeURIComponent("西红柿"));
    check(category.text.includes("/legal/rules#metrics"), "M7 列表页可跳转指标说明");
  } catch (e) {
    check(false, "M7", e.message);
  }

  // ---------- M8 佣金台账 + 月结 CSV ----------
  try {
    const aaron = await loginAs("aaron");
    const fiat = await postJson("/api/checkout", { items: [{ productId: "p001", qty: 1 }], payWith: "fiat", agreed: true }, aaron);
    const fiatOrderId = fiat.json?.data?.orderId;
    check(fiat.status === 200 && fiat.json?.data?.paid === true && Boolean(fiatOrderId), "M8 法币（mock）通道下单即支付");
    const fiatOrder = fiatOrderId ? (await getJson("/api/orders/" + fiatOrderId, aaron)).json?.data : null;
    check(fiatOrder?.status === "paid" && fiatOrder?.channel === "fiat" && String(fiatOrder?.transactionId).startsWith("fiat_"), "M8 法币订单记录渠道与流水号");

    const now = new Date();
    const month = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    const lisi = await loginAs("lisi");
    const ledger = await getJson("/api/admin/commission?month=" + month, lisi);
    const rows = ledger.json?.data?.rows ?? [];
    const fiatRow = rows.find((r) => r.orderId === fiatOrderId);
    check(ledger.status === 200 && Boolean(fiatRow), "M8 佣金台账包含法币订单行");
    check(fiatRow?.rate === 0.03 && fiatRow?.commissionCents === Math.round((fiatOrder?.goodsCents ?? 0) * 0.03), "M8 法币段佣金 = 商品金额 × 3%", "commission=" + (fiatRow?.commissionCents ?? "?"));
    check(rows.some((r) => r.channel === "rice" && r.rate === 0 && r.commissionCents === 0), "M8 稻米段免佣（0%）");

    const csvRes = await request(BASE + "/api/admin/commission/export?month=" + month, {}, lisi);
    const csv = await csvRes.text();
    check(csvRes.status === 200 && (csvRes.headers.get("content-type") || "").includes("text/csv"), "M8 月结 CSV 可导出");
    check(csv.includes(fiatOrderId) && csv.includes("3%") && csv.includes(String(fiatRow?.commissionCents ?? "")), "M8 CSV 与订单可核对（订单号/佣金率/佣金）");
    const page = await get("/admin/commission?month=" + month, lisi);
    check(page.status === 200 && page.text.includes("佣金台账") && page.text.includes("导出 CSV"), "M8 佣金台账页可访问");
    const denied = await get("/admin/commission", aaron);
    check(denied.text.includes("无台账权限"), "M8 非运营不可查看佣金台账");
  } catch (e) {
    check(false, "M8", e.message);
  }

  // ---------- 排序（P2/P3）与 P5 页面 ----------
  try {
    const asc = await get("/category/" + encodeURIComponent("西红柿") + "?sort=price&order=asc");
    const desc = await get("/category/" + encodeURIComponent("西红柿") + "?sort=price&order=desc");
    const posAsc = { cheap: asc.text.indexOf("露天西红柿"), pricey: asc.text.indexOf("小番茄") };
    const posDesc = { cheap: desc.text.indexOf("露天西红柿"), pricey: desc.text.indexOf("小番茄") };
    check(posAsc.cheap >= 0 && posAsc.pricey >= 0 && posAsc.cheap < posAsc.pricey, "P3 价格升序排序生效");
    check(posDesc.cheap >= 0 && posDesc.pricey >= 0 && posDesc.pricey < posDesc.cheap, "P3 价格降序排序生效");
    check(asc.text.includes("sort=power") && asc.text.includes("sort=distance"), "P3 产品力/距离排序入口存在");
    const csa = await get("/csa?sort=price&order=asc");
    check(csa.text.includes("sort=power") && csa.text.includes("sort=price"), "P2 份额农园排序入口存在");
    const home = await get("/");
    check(home.text.includes("联盟公示"), "首页联盟公示栏");
    check(home.text.includes("/messages"), "悬浮条消息入口链接到 /messages");

    const aaron = await loginAs("aaron");
    const sharesPage = await get("/me/shares", aaron);
    check(sharesPage.status === 200 && sharesPage.text.includes("我的CSA份额") && sharesPage.text.includes("剩余配送"), "P5a 我的CSA份额页");
    const anonShares = await get("/me/shares");
    check(anonShares.text.includes("乡建DAO 登录"), "P5 未登录访问份额页引导登录");
    const messages = await get("/messages", aaron);
    check(messages.status === 200 && messages.text.includes("站内信"), "P5c 消息页");
    const support = await get("/support");
    check(support.status === 200 && support.text.includes("联盟客服"), "P5d 联盟客服页");
    const feedback = await get("/feedback");
    check(feedback.status === 200 && feedback.text.includes("提交反馈"), "P5e 反馈页");
  } catch (e) {
    check(false, "排序/P5", e.message);
  }

  // ---------- 额度/限售（LIMITED） ----------
  try {
    const fixtureId = "ord_quota_fixture_" + Date.now();
    mutateDb((db) => {
      db.orders.push({
        id: fixtureId,
        userId: "fixture-user",
        items: [{ kind: "product", productId: "p010", title: "紫长茄", priceCents: 1080, qty: 2, unit: "500g", farmId: "farm2", farmName: "苍山脚下小院", cat3: "茄子" }],
        amountCents: 2160,
        goodsCents: 2160,
        shippingFeeCents: 0,
        totalCents: 2160,
        status: "paid",
        channel: "rice",
        ricePaymentId: null,
        transactionId: "fixture_tx_" + Date.now(),
        fulfillmentStatus: "pending",
        fulfillment: { status: "pending" },
        createdAt: Date.now(),
        paidAt: Date.now(),
      });
    });
    try {
      const limitedPage = await get("/category/" + encodeURIComponent("茄子"));
      check(limitedPage.text.includes("已达约定销售量") && limitedPage.text.includes("该份额农场已达联盟约定销售量"), "额度：受限商品标灰后移 + 精确提示文案");
      const jar = await loginAs("aaron");
      const blocked = await postJson("/api/checkout", { items: [{ productId: "p010", qty: 1 }], payWith: "rice", agreed: true }, jar);
      check(blocked.status === 422 && blocked.json?.error?.code === "limited", "额度：受限商品不能下单", "status=" + blocked.status);
    } finally {
      mutateDb((db) => {
        db.orders = db.orders.filter((o) => o.id !== fixtureId);
      });
    }
  } catch (e) {
    check(false, "额度", e.message);
  }
}

try {
  await main();
} catch (e) {
  fail += 1;
  console.log("FAIL unexpected: " + (e?.stack || e));
}
console.log("ROADMAP SUMMARY " + pass + " PASS / " + fail + " FAIL");
process.exit(fail > 0 ? 1 : 0);
