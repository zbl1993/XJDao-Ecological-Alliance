#!/usr/bin/env node
/**
 * 乡建DAO 真实连接 · 启动真实模式实例（默认 3005，独立数据 db.real.json）
 *
 * 默认用「生产构建 + next start」：路由清单稳定、不会被并发改文件搞崩（dev 模式在有人同时改代码时会偶发 404）。
 *
 * 用法：
 *   node scripts/run-real.mjs                  # 构建（如需）后 next start -p 3005
 *   node scripts/run-real.mjs --rebuild        # 强制重新构建
 *   node scripts/run-real.mjs --dev            # 用 next dev（改代码即时生效，但可能 404）
 *   node scripts/run-real.mjs --dry            # 只打印将注入的配置（密钥脱敏）
 *
 * 为什么单独起一个端口：3000 是 mock 演示线，真实连接测试并行跑不打断演示；
 * 真实模式写不同的 DB_FILE，两条线数据互不污染。
 */
import { spawn, spawnSync } from "node:child_process";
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
const DEV = args.includes("--dev");
const REBUILD = args.includes("--rebuild");
const NEXT = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
const DIST_DIR = ".next-real";

if (!fs.existsSync(REAL_ENV_PATH)) {
  console.error("缺少 .qa/env/real.env（先跑 node scripts/real-tunnel.mjs --apply）");
  process.exit(1);
}

const env = loadEnvFile(REAL_ENV_PATH);
const tunnel = readTunnelInfo();

// 支持 --set KEY=VALUE 覆盖（可重复），用于接 stub 网关等测试场景
const setOverrides = {};
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--set" && args[i + 1]) {
    const pair = args[i + 1];
    const eq = pair.indexOf("=");
    if (eq > 0) setOverrides[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
  }
}

const overrides = {
  ...env,
  ...setOverrides,
  PORT: String(PORT),
  DB_FILE: setOverrides.DB_FILE || env.DB_FILE || "db.real.json",
  NEXT_DIST_DIR: DEV ? ".next" : DIST_DIR,
};

console.log("乡建DAO 真实模式实例 · 端口 " + PORT + (DEV ? "（next dev）" : "（生产构建）"));
for (const [key, value] of [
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
  ["NEXT_DIST_DIR", overrides.NEXT_DIST_DIR],
]) {
  console.log("  " + key.padEnd(24) + " = " + (value ?? "(空)"));
}

if (tunnel?.origin && !String(overrides.TUNNEL_ORIGIN || "").includes(tunnel.origin)) {
  console.log("");
  console.log("⚠ 隧道地址与配置不一致：隧道=" + tunnel.origin + "，配置=" + (overrides.TUNNEL_ORIGIN || "(空)"));
  console.log("  先跑 node scripts/real-tunnel.mjs --port " + PORT + " --apply 回填，再重启本脚本。");
}

if (!overrides.XJDAO_CLIENT_ID || !overrides.XJDAO_CLIENT_SECRET) {
  console.log("");
  console.log("⚠ 还没有 client_id / client_secret：实例可以起、健康检查与参数契约可验证，但真实登录（D1）走不通。");
}

if (DRY) process.exit(0);

if (await isPortBusy(PORT)) {
  console.error("端口 " + PORT + " 已被占用，换一个：node scripts/run-real.mjs --port 3010");
  process.exit(1);
}

const buildId = path.join(ROOT, DIST_DIR, "BUILD_ID");

if (!DEV && (REBUILD || !fs.existsSync(buildId))) {
  console.log("");
  console.log("构建中（distDir=" + DIST_DIR + "）…");
  const build = spawnSync(process.execPath, [NEXT, "build"], {
    cwd: ROOT,
    env: { ...process.env, ...overrides },
    stdio: "inherit",
  });
  if (build.status !== 0) {
    console.error("构建失败（status=" + build.status + "）。修完再跑，或先用 --dev 起来看页面。");
    process.exit(build.status || 1);
  }
}

const nextArgs = DEV ? [NEXT, "dev", "-p", String(PORT)] : [NEXT, "start", "-p", String(PORT)];

const child = spawn(process.execPath, nextArgs, {
  cwd: ROOT,
  env: { ...process.env, ...overrides },
  stdio: "inherit",
  windowsHide: false,
});

// 端口就绪后再提示一次隧道地址，方便直接贴给别人
const readyPoll = setInterval(async () => {
  if (await isPortBusy(PORT)) {
    clearInterval(readyPoll);
    const origin = overrides.TUNNEL_ORIGIN || "";
    console.log("");
    console.log("真实实例就绪：http://127.0.0.1:" + PORT + (origin ? "  |  公网：" + origin : ""));
    console.log("自检：node scripts/verify-real.mjs --port " + PORT);
  }
}, 1500);
readyPoll.unref?.();

child.on("exit", (code) => {
  clearInterval(readyPoll);
  process.exit(code ?? 0);
});
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    try {
      child.kill();
    } catch {
      /* ignore */
    }
    process.exit(0);
  });
}

async function isPortBusy(port) {
  try {
    const r = await fetch("http://127.0.0.1:" + port + "/api/health", { redirect: "manual", signal: AbortSignal.timeout(2500) });
    return r.status > 0;
  } catch {
    return false;
  }
}
