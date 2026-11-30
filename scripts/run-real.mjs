#!/usr/bin/env node
/**
 * 乡建DAO 真实连接 · 启动真实模式实例（默认 3005，独立数据 db.real.json）
 *
 * 用法：
 *   node scripts/run-real.mjs                 # 读 .qa/env/real.env，启动 next dev -p 3005
 *   node scripts/run-real.mjs --port 3010
 *   node scripts/run-real.mjs --dry            # 只打印将注入的配置（密钥脱敏），不启动
 *
 * 为什么单独起一个端口：3000 是 mock 演示线，真实连接测试并行跑不打断演示；
 * 真实模式会写不同的 DB_FILE，两条线的数据互不污染。
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT, REAL_ENV_PATH, loadEnvFile, mask, readTunnelInfo } from "./env-file.mjs";

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const PORT = Number(argValue("--port", 3005));
const DRY = args.includes("--dry");

if (!fs.existsSync(REAL_ENV_PATH)) {
  console.error("缺少 .qa/env/real.env");
  process.exit(1);
}

const env = loadEnvFile(REAL_ENV_PATH);
const tunnel = readTunnelInfo();

const overrides = {
  ...env,
  PORT: String(PORT),
  DB_FILE: env.DB_FILE || "db.real.json",
};

const report = [
  ["XJDAO_MODE", overrides.XJDAO_MODE],
  ["XJDAO_FRONTEND_ORIGIN", overrides.XJDAO_FRONTEND_ORIGIN],
  ["XJDAO_API_ORIGIN", overrides.XJDAO_API_ORIGIN],
  ["XJDAO_CLIENT_ID", overrides.XJDAO_CLIENT_ID ? mask(overrides.XJDAO_CLIENT_ID) : "(未填)"],
  ["XJDAO_CLIENT_SECRET", overrides.XJDAO_CLIENT_SECRET ? mask(overrides.XJDAO_CLIENT_SECRET) : "(未填)"],
  ["XJDAO_REDIRECT_URI", overrides.XJDAO_REDIRECT_URI],
  ["XJDAO_SCOPES", overrides.XJDAO_SCOPES],
  ["RICE_API_BASE_URL", overrides.RICE_API_BASE_URL],
  ["RICE_POINT_ID", overrides.RICE_POINT_ID || "(未填)"],
  ["RICE_PAYMENT_KEY", overrides.RICE_PAYMENT_KEY ? mask(overrides.RICE_PAYMENT_KEY) : "(未填)"],
  ["RICE_RETURN_URL", overrides.RICE_RETURN_URL],
  ["APP_BASE_URL", overrides.APP_BASE_URL],
  ["DB_FILE", overrides.DB_FILE],
];

console.log("乡建DAO 真实模式实例 · 端口 " + PORT);
for (const [key, value] of report) console.log("  " + key.padEnd(24) + " = " + (value ?? "(空)"));

if (tunnel?.origin && !String(overrides.TUNNEL_ORIGIN || "").includes(tunnel.origin)) {
  console.log("");
  console.log("⚠ 隧道地址与 real.env 不一致：隧道=" + tunnel.origin + "，配置=" + (overrides.TUNNEL_ORIGIN || "(空)"));
  console.log("  先跑 node scripts/real-tunnel.mjs --port " + PORT + " --apply 回填。");
}

if (!overrides.XJDAO_CLIENT_ID || !overrides.XJDAO_CLIENT_SECRET) {
  console.log("");
  console.log("⚠ 还没有 client_id / client_secret：可以启动并通过静态检查，但真实登录（D1）走不通。");
}

if (DRY) process.exit(0);

const portBusy = await isPortBusy(PORT);
if (portBusy) {
  console.error("端口 " + PORT + " 已被占用，换一个：node scripts/run-real.mjs --port 3010");
  process.exit(1);
}

const child = spawn(process.execPath, [path.join(ROOT, "node_modules", "next", "dist", "bin", "next"), "dev", "-p", String(PORT)], {
  cwd: ROOT,
  env: { ...process.env, ...overrides },
  stdio: "inherit",
  windowsHide: false,
});

child.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => {
  try {
    child.kill();
  } catch {
    /* ignore */
  }
  process.exit(0);
});

async function isPortBusy(port) {
  try {
    const r = await fetch("http://127.0.0.1:" + port + "/api/health", { redirect: "manual" });
    return r.status > 0;
  } catch {
    return false;
  }
}
