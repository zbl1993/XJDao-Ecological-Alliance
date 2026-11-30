#!/usr/bin/env node
/**
 * 乡建DAO 真实连接 · 公网隧道 → 本地 next dev（默认 127.0.0.1:3005）
 *
 * 用法：
 *   node scripts/real-tunnel.mjs --port 3005 --apply       # auto：先试 cloudflared，连不上自动换 pinggy
 *   node scripts/real-tunnel.mjs --provider pinggy         # 强制 SSH 隧道
 *   node scripts/real-tunnel.mjs --provider cloudflared    # 强制 cloudflared
 *
 * 本机实测（2026-11-30，fake-ip 代理网络，出口基本只有 80/443）：
 *   - cloudflared：需要 7844；TCP 能连上（被代理接住）但 TLS 立刻 EOF → 不可用
 *   - serveo / localhost.run / tunnelmole(8083)：端口被拦 → 不可用
 *   - pinggy（ssh -p 443）：可用；免费版对「浏览器直接打开」会插一次 Caution 页，点继续即过
 *
 * 判定「隧道真的通了」：cloudflared 收到 "Registered tunnel connection"；pinggy 打出 https 地址。
 * 只有确认可用之后才回填 .qa/env/real.env，避免把死地址写进配置。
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
const WANT = argValue("--provider", "auto");
const CF_PROTOCOL = argValue("--protocol", "http2");

function ts() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return "[" + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()) + "] ";
}
const log = (m) => console.log(ts() + m);

fs.mkdirSync(QA_ENV_DIR, { recursive: true });

const CF_BIN =
  [path.join(ROOT, ".qa", "tunnel", "cloudflared.exe"), path.join(ROOT, ".qa", "tunnel", "cloudflared")].find((p) => fs.existsSync(p)) || null;
const SSH_BIN = fs.existsSync("C:\\WINDOWS\\System32\\OpenSSH\\ssh.exe") ? "C:\\WINDOWS\\System32\\OpenSSH\\ssh.exe" : "ssh";

let activeChild = null;
let stopped = false;

function killActive() {
  if (!activeChild) return;
  try {
    activeChild.kill();
  } catch {
    /* ignore */
  }
  activeChild = null;
}

function stop(code, originArr) {
  if (stopped) return;
  stopped = true;
  killActive();
  const origin = originArr.find(Boolean) || readOrigin();
  if (origin) writeTunnelJson(origin, { stoppedAt: Date.now() });
  process.exit(code);
}

function readOrigin() {
  try {
    const j = JSON.parse(fs.readFileSync(TUNNEL_JSON_PATH, "utf8"));
    return j.origin || null;
  } catch {
    return null;
  }
}

function writeTunnelJson(origin, extra = {}, meta = {}) {
  fs.writeFileSync(
    TUNNEL_JSON_PATH,
    JSON.stringify(
      {
        provider: meta.provider || "unknown",
        origin,
        port: PORT,
        startedAt: meta.startedAt || Date.now(),
        redirectUri: origin + "/api/auth/xjdao/callback",
        riceReturnUrl: origin + "/rice/return",
        expiresAt: meta.expiresAt || null,
        ...extra,
      },
      null,
      2,
    ),
  );
}

async function probe(url, tries = 10) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000) });
      if (r.status > 0) return r.status;
    } catch {
      /* 隧道刚建立，DNS/证书可能还没就绪 */
    }
    await new Promise((res) => setTimeout(res, 1500));
  }
  return 0;
}

/** cloudflared：只有收到 Registered tunnel connection 才算成功。 */
function startCloudflared() {
  return new Promise((resolve, reject) => {
    if (!CF_BIN) return reject(new Error("找不到 cloudflared（.qa/tunnel/cloudflared.exe）"));
    log("尝试 cloudflared（protocol=" + CF_PROTOCOL + "，需要放通 7844）");
    const child = spawn(CF_BIN, ["tunnel", "--url", "http://127.0.0.1:" + PORT, "--protocol", CF_PROTOCOL, "--no-autoupdate"], {
      cwd: ROOT,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    activeChild = child;
    const started = Date.now();
    let buf = "";
    let candidate = "";
    let edgeErrors = 0;
    let settled = false;
    let timer = null;

    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearInterval(timer);
      if (err) {
        killActive();
        reject(err);
      } else {
        resolve({ child, origin: candidate, provider: "cloudflared", expiresAt: null });
      }
    };

    const onChunk = (chunk) => {
      const text = chunk.toString();
      buf = (buf + text).slice(-8000);
      const m = buf.match(/https:\/\/[a-z0-9][a-z0-9-]*\.trycloudflare\.com/);
      if (m) candidate = m[0];
      if (/Registered tunnel connection/i.test(text)) {
        log("cloudflared 已连上 Cloudflare edge");
        finish(null);
      }
      if (/TLS handshake with edge error|Unable to establish connection with Cloudflare edge|Failed to dial a quic connection/i.test(text)) {
        edgeErrors += 1;
      }
    };
    child.stdout.on("data", onChunk);
    child.stderr.on("data", onChunk);
    child.on("exit", (code) => finish(new Error("cloudflared 退出 code=" + code)));

    timer = setInterval(() => {
      if (settled) return;
      if (edgeErrors >= 3) {
        log("cloudflared 连不上 edge（本机网络拦 7844）");
        finish(new Error("edge_unreachable"));
      } else if (Date.now() - started > 40000) {
        finish(new Error("cloudflared 40 秒未连上 edge"));
      }
    }, 1000);
  });
}

/** pinggy：打出 https 地址即成功。 */
function startPinggy() {
  return new Promise((resolve, reject) => {
    log("尝试 pinggy（ssh -p 443 → " + PORT + "）");
    const known = path.join(QA_ENV_DIR, "ssh_known_hosts");
    const child = spawn(
      SSH_BIN,
      [
        "-o", "StrictHostKeyChecking=no",
        "-o", "UserKnownHostsFile=" + known,
        // 保活：本机代理会切断空闲 TCP，之前两次掉线都是这个问题
        "-o", "ServerAliveInterval=15",
        "-o", "ServerAliveCountMax=3",
        "-o", "TCPKeepAlive=yes",
        "-o", "ExitOnForwardFailure=yes",
        "-o", "Compression=no",
        "-p", "443",
        "-R", "0:127.0.0.1:" + PORT,
        "-T",
        "a.pinggy.io",
      ],
      { cwd: ROOT, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] },
    );
    activeChild = child;
    const started = Date.now();
    let buf = "";
    let expiresAt = null;
    let settled = false;
    let timer = null;

    const finish = (err, url) => {
      if (settled) return;
      settled = true;
      clearInterval(timer);
      if (err) {
        killActive();
        reject(err);
      } else {
        resolve({ child, origin: url, provider: "pinggy", expiresAt });
      }
    };

    const onChunk = (chunk) => {
      const text = chunk.toString();
      buf = (buf + text).slice(-8000);
      const mExp = text.match(/expire in (\d+) minutes?/i);
      if (mExp) expiresAt = Date.now() + Number(mExp[1]) * 60 * 1000;
      for (const line of text.split(/\r?\n/)) {
        const t = line.trim();
        if (!t) continue;
        const m = t.match(/https:\/\/[a-z0-9-]+\.(?:free\.pinggy\.net|run\.pinggy-free\.link)/i);
        if (m) {
          log("pinggy 转发已建立");
          finish(null, m[0]);
          return;
        }
        if (/authenticated|expire in|Error|error/i.test(t)) log("pinggy: " + t.slice(0, 160));
      }
    };
    child.stdout.on("data", onChunk);
    child.stderr.on("data", onChunk);
    child.on("exit", (code) => finish(new Error("ssh/pinggy 退出 code=" + code)));

    timer = setInterval(() => {
      if (!settled && Date.now() - started > 45000) finish(new Error("pinggy 45 秒没给地址"));
    }, 1000);
  });
}

async function startTunnel() {
  if (WANT === "cloudflared") return startCloudflared();
  if (WANT === "pinggy") return startPinggy();
  try {
    return await startCloudflared();
  } catch (e) {
    log("cloudflared 不可用：" + e.message + " → 自动改用 pinggy");
    return startPinggy();
  }
}

try {
  const tunnel = await startTunnel();
  const origin = tunnel.origin.replace(/\/+$/, "");
  const redirect = origin + "/api/auth/xjdao/callback";
  const riceReturn = origin + "/rice/return";
  const meta = { provider: tunnel.provider, startedAt: Date.now(), expiresAt: tunnel.expiresAt };

  log("隧道地址：" + origin);
  writeTunnelJson(origin, {}, meta);

  if (APPLY) {
    setEnvValues(REAL_ENV_PATH, {
      TUNNEL_ORIGIN: origin,
      APP_BASE_URL: "{TUNNEL_ORIGIN}",
      XJDAO_REDIRECT_URI: "{TUNNEL_ORIGIN}/api/auth/xjdao/callback",
      RICE_RETURN_URL: "{TUNNEL_ORIGIN}/rice/return",
    });
    log("已回填 .qa/env/real.env（TUNNEL_ORIGIN / APP_BASE_URL / 两处回调）");
  }

  const status = await probe(origin + "/api/health");
  log(status === 200 ? "隧道贯通：GET /api/health → 200" : "注意：隧道 /api/health 返回 " + status + "（先跑 node scripts/run-real.mjs 才有人应答）");

  console.log("");
  console.log("============ 填进乡建DAO开发者后台（https://xjdao.net/developer） ============");
  console.log("OAuth 应用 · HTTPS 回调地址 :  " + redirect);
  console.log("收款应用 · HTTPS 返回地址   :  " + riceReturn);
  console.log("=============================================================================");
  if (tunnel.provider === "pinggy") {
    console.log("提示：pinggy 免费版对浏览器直开会先出一次 Caution 页，点继续即跳到本站（登录回调也会经过它）。");
    if (tunnel.expiresAt) console.log("      隧道有效期到 " + new Date(tunnel.expiresAt).toLocaleString("zh-CN") + "，到期重跑本脚本会换地址。");
  }
  console.log("");

  tunnel.child.on("exit", (code) => {
    if (stopped) return;
    console.error("隧道进程退出（code " + code + "）；重跑本脚本会换新地址，记得同步 xjdao 后台。");
    process.exit(code || 1);
  });

  process.on("SIGINT", () => stop(0, [origin]));
  process.on("SIGTERM", () => stop(0, [origin]));
  const keepAlive = setInterval(() => {}, 3600 * 1000);
  keepAlive.unref?.();
} catch (e) {
  console.error("隧道启动失败：" + (e instanceof Error ? e.message : String(e)));
  console.error("排查：node scripts/real-tunnel.mjs --provider pinggy   # 强制 SSH 隧道");
  stop(1, []);
}
