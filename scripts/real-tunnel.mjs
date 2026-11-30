#!/usr/bin/env node
/**
 * 乡建DAO 真实连接 · 隧道（cloudflared quick tunnel → 本地 next dev）
 *
 * 用法：
 *   node scripts/real-tunnel.mjs                     # 隧道指向 127.0.0.1:3005
 *   node scripts/real-tunnel.mjs --port 3005
 *   node scripts/real-tunnel.mjs --port 3005 --apply # 并把地址回填进 .qa/env/real.env
 *
 * 说明：
 * - quick tunnel 每次重启都会换一个 https://<随机>.trycloudflare.com 地址；
 *   所以 xjdao 开发者后台里登记的回调地址必须跟着改（脚本会把要粘贴的地址打出来）。
 * - 隧道进程是前台常驻的，用 Ctrl+C 退出；退出前会把 tunnel.json 标记为已停止。
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT, QA_ENV_DIR, REAL_ENV_PATH, TUNNEL_JSON_PATH, setEnvValues } from "./env-file.mjs";

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const PORT = Number(argValue("--port", process.env.PORT || 3005));
const APPLY = args.includes("--apply");
// 本机 DNS 被代理接管（fake-ip 198.18.x.x），QUIC/UDP 7844 走不通，默认用 HTTP/2 over TCP 443
const PROTOCOL = argValue("--protocol", "http2");

const CANDIDATES = [
  path.join(ROOT, ".qa", "tunnel", "cloudflared.exe"),
  path.join(ROOT, ".qa", "tunnel", "cloudflared"),
  "cloudflared",
];

function findCloudflared() {
  for (const c of CANDIDATES) {
    if (c === "cloudflared") return c;
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function fmt(ms) {
  return String(ms).padStart(2, "0");
}

function log(msg) {
  const t = new Date();
  console.log("[" + fmt(t.getHours()) + ":" + fmt(t.getMinutes()) + ":" + fmt(t.getSeconds()) + "] " + msg);
}

const bin = findCloudflared();
if (!bin) {
  console.error("找不到 cloudflared。请先下载到 .qa/tunnel/cloudflared.exe：");
  console.error("  https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe");
  process.exit(1);
}

fs.mkdirSync(QA_ENV_DIR, { recursive: true });

log("启动隧道 → http://127.0.0.1:" + PORT + "（cloudflared: " + bin + "，protocol=" + PROTOCOL + "）");

const child = spawn(bin, ["tunnel", "--url", "http://127.0.0.1:" + PORT, "--protocol", PROTOCOL, "--no-autoupdate"], {
  cwd: ROOT,
  windowsHide: true,
  stdio: ["ignore", "pipe", "pipe"],
});

let origin = null;
let buffer = "";
const URL_RE = /https:\/\/[a-z0-9][a-z0-9-]*\.trycloudflare\.com/;

function onChunk(chunk) {
  const text = chunk.toString();
  buffer = (buffer + text).slice(-8000);
  if (!origin) {
    const m = buffer.match(URL_RE);
    if (m) onOrigin(m[0]);
    return;
  }
  // 隧道建立后再把 cloudflared 的关键日志透出来
  for (const line of text.split(/\r?\n/)) {
    if (/ERR|error|Registered tunnel connection|Requesting new quick Tunnel/i.test(line)) log("cloudflared: " + line.trim().slice(0, 200));
  }
}

child.stdout.on("data", onChunk);
child.stderr.on("data", onChunk);

let stopped = false;
function stop(code = 0) {
  if (stopped) return;
  stopped = true;
  try {
    child.kill();
  } catch {
    /* ignore */
  }
  try {
    const prev = fs.existsSync(TUNNEL_JSON_PATH) ? JSON.parse(fs.readFileSync(TUNNEL_JSON_PATH, "utf8")) : {};
    fs.writeFileSync(TUNNEL_JSON_PATH, JSON.stringify({ ...prev, origin, port: PORT, stoppedAt: Date.now() }, null, 2));
  } catch {
    /* ignore */
  }
  process.exit(code);
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

child.on("exit", (code) => {
  if (!stopped && !origin) {
    console.error("cloudflared 退出（code " + code + "），未拿到隧道地址。");
    process.exit(1);
  }
});

async function probe(url, tries = 20) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const r = await fetch(url, { redirect: "manual" });
      if (r.status > 0) return r.status;
    } catch {
      /* 隧道刚建立时 DNS/证书可能还没就绪 */
    }
    await new Promise((res) => setTimeout(res, 1500));
  }
  return 0;
}

async function onOrigin(url) {
  origin = url.replace(/\/+$/, "");
  log("隧道地址：" + origin);
  const redirect = origin + "/api/auth/xjdao/callback";
  const riceReturn = origin + "/rice/return";

  fs.writeFileSync(
    TUNNEL_JSON_PATH,
    JSON.stringify({ origin, port: PORT, startedAt: Date.now(), redirectUri: redirect, riceReturnUrl: riceReturn }, null, 2),
  );

  if (APPLY) {
    setEnvValues(REAL_ENV_PATH, {
      TUNNEL_ORIGIN: origin,
      APP_BASE_URL: "{TUNNEL_ORIGIN}",
      XJDAO_REDIRECT_URI: "{TUNNEL_ORIGIN}/api/auth/xjdao/callback",
      RICE_RETURN_URL: "{TUNNEL_ORIGIN}/rice/return",
    });
    log("已回填 .qa/env/real.env 的 TUNNEL_ORIGIN / 回调地址");
  }

  const status = await probe(origin + "/api/health", 24);
  if (status === 200) log("隧道贯通：GET " + origin + "/api/health → 200");
  else log("注意：隧道 /api/health 返回 " + status + "，检查 " + PORT + " 端口是否在跑（node scripts/run-real.mjs）");

  console.log("");
  console.log("================ 把下面两个地址填进乡建DAO开发者后台 ================");
  console.log("OAuth 应用 · HTTPS 回调地址 :  " + redirect);
  console.log("收款应用 · HTTPS 返回地址   :  " + riceReturn);
  console.log("回调地址每次重启隧道都会变，改完回填后无需改代码。");
  console.log("==================================================================");
  console.log("");
}

// 90 秒内拿不到地址视为失败
setTimeout(() => {
  if (!origin && !stopped) {
    console.error("90 秒内没拿到隧道地址，cloudflared 输出如下：");
    console.error(buffer.slice(-2000));
    stop(1);
  }
}, 90000).unref?.();
