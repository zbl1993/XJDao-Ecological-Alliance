#!/usr/bin/env node
/**
 * 预热 Next dev 路由，避免「改完代码立刻跑 verifier」时遇到 on-demand 编译导致的
 * fetch failed / Connection closed 假失败。
 *
 * 用法：node scripts/warm-routes.mjs [baseUrl] [--timeout=90]
 * 退出码：全部 200 → 0；否则 1（并打印每个失败路由）。
 */
const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith("--")) || "http://127.0.0.1:3001").replace(/\/$/, "");
const timeoutArg = args.find((a) => a.startsWith("--timeout="));
const timeoutSec = timeoutArg ? Number(timeoutArg.split("=")[1]) : 90;

const ROUTES = [
  "/",
  "/csa",
  "/category/" + encodeURIComponent("西红柿"),
  "/shop/farm1",
  "/shop/farm2",
  "/shares/s1",
  "/search?q=" + encodeURIComponent("番茄"),
  "/cart",
  "/checkout",
  "/me",
  "/me/cert",
  "/messages",
  "/support",
  "/feedback",
  "/legal/terms",
  "/legal/privacy",
  "/legal/trade",
  "/legal/rules",
  "/about",
  "/admin/cert",
  "/admin/orders",
  "/admin/after-sales",
  "/admin/commission",
  "/mock-xjdao/feed",
  "/api/health",
  "/api/me",
  "/api/products?withShares=1",
  "/api/activities",
  "/api/orders/ord_warmup_probe",
  "/api/cert/requests",
  "/api/admin/commission?month=2026-11",
];

const deadline = Date.now() + timeoutSec * 1000;
const failed = [];

for (const route of ROUTES) {
  let ok = false;
  let last = "";
  while (Date.now() < deadline) {
    try {
      const res = await fetch(base + route, { redirect: "manual" });
      const text = await res.text();
      if (res.status < 500 && !text.includes("Application error")) {
        ok = true;
        break;
      }
      last = "HTTP " + res.status;
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (ok) {
    console.log("OK   " + route);
  } else {
    failed.push(route + " (" + last + ")");
    console.log("FAIL " + route + " (" + last + ")");
  }
}

if (failed.length > 0) {
  console.error("\n预热失败 " + failed.length + " 条：");
  for (const item of failed) console.error(" - " + item);
  process.exit(1);
}
console.log("\n全部路由已预热（" + ROUTES.length + " 条），可以运行 verifier。");
