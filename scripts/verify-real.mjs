#!/usr/bin/env node
/**
 * 乡建DAO 真实连接 · 自检（隧道 + 真实模式 + OAuth 参数契约）
 *
 * 用法：
 *   node scripts/verify-real.mjs                      # 本地实例默认 http://127.0.0.1:3005
 *   node scripts/verify-real.mjs --port 3010
 *   node scripts/verify-real.mjs --base https://xxx.trycloudflare.com
 *
 * 退出码：0 全通过 / 1 有失败 / 2 无失败但有「阻塞项」（通常是还缺 client_id/secret）
 *
 * 判定标准：能过 1~8 说明「隧道 + 真实模式 + OAuth 请求参数」都已经对齐 xjdao 契约；
 * 9~12 需要用户先在 xjdao 后台登记应用、填密钥。
 */
import fs from "node:fs";
import { REAL_ENV_PATH, loadEnvFile, readTunnelInfo, mask } from "./env-file.mjs";

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const PORT = Number(argValue("--port", 3005));
const BASE = (argValue("--base", "http://127.0.0.1:" + PORT)).replace(/\/+$/, "");
const T0 = Date.now();

let pass = 0;
let fail = 0;
let block = 0;
const notes = [];

function ok(n, name, detail) {
  pass += 1;
  console.log("PASS    " + n + ". " + name + (detail ? "  → " + detail : ""));
}
function bad(n, name, reason) {
  fail += 1;
  console.log("FAIL    " + n + ". " + name + "  → " + reason);
}
function blocked(n, name, reason) {
  block += 1;
  console.log("BLOCKED " + n + ". " + name + "  → " + reason);
}

async function get(url, init = {}) {
  // 公网抖动（隧道/xjdao.net）重试一次，避免把偶发超时当失败
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await fetch(url, { redirect: "manual", ...init, signal: AbortSignal.timeout(15000) });
    } catch (e) {
      lastErr = e;
      if (attempt === 0) await new Promise((res) => setTimeout(res, 600));
    }
  }
  throw lastErr;
}

const env = fs.existsSync(REAL_ENV_PATH) ? loadEnvFile(REAL_ENV_PATH) : null;
const tunnel = readTunnelInfo();

console.log("乡建DAO 真实连接自检 · base=" + BASE);
console.log("");

// 1. 配置文件
let cfg = env;
if (!cfg) {
  bad(1, "读取 .qa/env/real.env", "文件不存在");
  cfg = {};
} else ok(1, "读取 .qa/env/real.env", "已解析 " + Object.keys(cfg).length + " 项");

// 2. 模式
if (cfg.XJDAO_MODE === "real") ok(2, "XJDAO_MODE=real");
else bad(2, "XJDAO_MODE=real", "当前为 " + (cfg.XJDAO_MODE || "(空)"));

// 3. 本地实例
let health = null;
try {
  const r = await get(BASE + "/api/health");
  health = await r.json();
  if (r.ok && health.mode === "real") ok(3, "本地实例 /api/health", "mode=real db=" + health.db);
  else bad(3, "本地实例 /api/health", "status=" + r.status + " mode=" + (health && health.mode));
} catch (e) {
  bad(3, "本地实例 /api/health", "连不上 " + BASE + "（先跑 node scripts/run-real.mjs）");
}

// 4. 隧道地址登记
const tunnelOrigin = (tunnel && !tunnel.stoppedAt ? tunnel.origin : "") || cfg.TUNNEL_ORIGIN || "";
if (tunnelOrigin) {
  if (tunnelOrigin.startsWith("https://")) ok(4, "隧道地址为 HTTPS", tunnelOrigin);
  else bad(4, "隧道地址为 HTTPS", tunnelOrigin);
} else blocked(4, "隧道地址为 HTTPS", "没有隧道地址（先跑 node scripts/real-tunnel.mjs --apply）");

// 5. 隧道贯通
if (tunnelOrigin) {
  try {
    const r = await get(tunnelOrigin + "/api/health");
    const body = await r.json();
    if (r.ok) ok(5, "隧道穿透到本地实例", "GET " + tunnelOrigin + "/api/health → mode=" + body.mode);
    else bad(5, "隧道穿透到本地实例", "status=" + r.status);
  } catch (e) {
    bad(5, "隧道穿透到本地实例", "请求失败：" + String(e.message || e).slice(0, 120));
  }
} else blocked(5, "隧道穿透到本地实例", "无隧道地址");

// 6. 回调地址规范（xjdao 表单要求 https:// + 完整地址、不含查询串/片段）
const redirect = cfg.XJDAO_REDIRECT_URI || "";
try {
  const u = new URL(redirect);
  const problems = [];
  if (u.protocol !== "https:") problems.push("不是 https");
  if (u.searchParams.toString()) problems.push("带查询参数");
  if (u.hash) problems.push("带片段");
  if (!u.pathname.endsWith("/api/auth/xjdao/callback")) problems.push("路径不是 /api/auth/xjdao/callback");
  if (u.hostname === "127.0.0.1" || u.hostname === "localhost") problems.push("是回环地址，xjdao 要求公网 HTTPS");
  if (problems.length) bad(6, "回调地址规范", problems.join("、") + "（" + redirect + "）");
  else ok(6, "回调地址规范", redirect);
} catch {
  bad(6, "回调地址规范", "不是合法 URL：" + (redirect || "(空)"));
}

// 7. xjdao.net 可达
try {
  const r = await get(cfg.XJDAO_FRONTEND_ORIGIN || "https://xjdao.net");
  if (r.status === 200) ok(7, "xjdao.net 可达", "GET / → 200");
  else bad(7, "xjdao.net 可达", "status=" + r.status);
} catch (e) {
  bad(7, "xjdao.net 可达", String(e.message || e).slice(0, 120));
}

// 8. token 端点错误形状（契约对齐：路径正确、返回 JSON 而不是 404）
try {
  const r = await get((cfg.XJDAO_API_ORIGIN || "https://xjdao.net") + "/api/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=authorization_code&code=probe&client_id=probe&redirect_uri=" + encodeURIComponent(redirect || "https://example.com/cb"),
  });
  const text = await r.text();
  if (r.status >= 400 && r.status < 500 && /error|invalid/i.test(text)) ok(8, "token 端点契约", "bogus 请求 → " + r.status + " " + text.slice(0, 80));
  else bad(8, "token 端点契约", "status=" + r.status + " body=" + text.slice(0, 120));
} catch (e) {
  bad(8, "token 端点契约", String(e.message || e).slice(0, 120));
}

// 9. userinfo 未授权
try {
  const r = await get((cfg.XJDAO_API_ORIGIN || "https://xjdao.net") + "/api/oauth/userinfo");
  if (r.status === 401) ok(9, "userinfo 未授权拦截", "无 token → 401");
  else bad(9, "userinfo 未授权拦截", "status=" + r.status);
} catch (e) {
  bad(9, "userinfo 未授权拦截", String(e.message || e).slice(0, 120));
}

// 10. authorize 跳转参数（这是最关键的「接对了」证据）
let authorizeLocation = "";
try {
  // next dev 在有人同时改文件时会短暂丢失路由清单（返回 404），这里重试几次再判定
  let r = await get(BASE + "/api/auth/start?next=/me");
  for (let attempt = 0; r.status === 404 && attempt < 3; attempt += 1) {
    await new Promise((res) => setTimeout(res, 900));
    r = await get(BASE + "/api/auth/start?next=/me");
  }
  authorizeLocation = r.headers.get("location") || "";
  if (r.status === 503) {
    const body = await r.json().catch(() => ({}));
    blocked(10, "authorize 跳转参数", "应用返回配置不完整：" + ((body.issues || []).join("；") || "见 /api/health"));
  } else if (r.status !== 302) {
    throw new Error("status=" + r.status);
  } else {
    const u = new URL(authorizeLocation);
    const problems = [];
    if (u.origin + u.pathname !== (cfg.XJDAO_FRONTEND_ORIGIN || "https://xjdao.net") + "/oauth/authorize") problems.push("目标不是 " + (cfg.XJDAO_FRONTEND_ORIGIN || "https://xjdao.net") + "/oauth/authorize");
    if (u.searchParams.get("client_id") !== cfg.XJDAO_CLIENT_ID) problems.push("client_id 不符");
    if (u.searchParams.get("redirect_uri") !== redirect) problems.push("redirect_uri 不符");
    if (u.searchParams.get("response_type") !== "code") problems.push("response_type 不是 code");
    if (u.searchParams.get("code_challenge_method") !== "S256") problems.push("PKCE 方法不是 S256");
    const cc = u.searchParams.get("code_challenge") || "";
    if (cc.length < 43) problems.push("code_challenge 长度异常 (" + cc.length + ")");
    if (!u.searchParams.get("state")) problems.push("缺 state");
    if (problems.length) bad(10, "authorize 跳转参数", problems.join("；"));
    else ok(10, "authorize 跳转参数", "302 → " + u.origin + u.pathname + "（client_id/redirect_uri/PKCE/state 全对）");
  }
} catch (e) {
  bad(10, "authorize 跳转参数", String(e.message || e).slice(0, 140));
}

// 11. 客户端凭证
const hasCreds = Boolean(cfg.XJDAO_CLIENT_ID && cfg.XJDAO_CLIENT_SECRET) && !/^mock/i.test(cfg.XJDAO_CLIENT_ID);
if (hasCreds) ok(11, "客户端凭证已配置", "client_id=" + mask(cfg.XJDAO_CLIENT_ID) + " secret=" + mask(cfg.XJDAO_CLIENT_SECRET));
else blocked(11, "客户端凭证已配置", "去 https://xjdao.net/developer/oauth 登记应用后填入 .qa/env/real.env 的 XJDAO_CLIENT_ID / XJDAO_CLIENT_SECRET");

// 12. 用伪造 code 探客户端认证（invalid_grant = 客户端密钥有效；invalid_client = 密钥无效）
if (hasCreds) {
  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: cfg.XJDAO_CLIENT_ID,
      client_secret: cfg.XJDAO_CLIENT_SECRET,
      code: "probe_not_a_real_code",
      redirect_uri: redirect,
      code_verifier: "probe_verifier_probe_verifier_probe_verifier",
    });
    const r = await get((cfg.XJDAO_API_ORIGIN || "https://xjdao.net") + "/api/oauth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    const text = await r.text();
    if (/invalid_client|unauthorized_client/i.test(text)) bad(12, "客户端认证", "密钥被拒： " + text.slice(0, 140));
    else if (/invalid_grant|invalid_request/i.test(text)) ok(12, "客户端认证", "密钥有效（伪造 code → " + r.status + " " + text.slice(0, 60) + "）");
    else bad(12, "客户端认证", "未知响应 " + r.status + " " + text.slice(0, 140));
  } catch (e) {
    bad(12, "客户端认证", String(e.message || e).slice(0, 120));
  }
} else blocked(12, "客户端认证", "缺凭证");

// 13. 真实稻米通道配置
const riceOk = cfg.RICE_API_BASE_URL === "https://xjdao.net" && Boolean(cfg.RICE_POINT_ID);
if (riceOk) ok(13, "稻米通道指向真实 xjdao", "point_id=" + mask(cfg.RICE_POINT_ID) + " return=" + cfg.RICE_RETURN_URL);
else if (cfg.RICE_API_BASE_URL === "https://xjdao.net") blocked(13, "稻米通道指向真实 xjdao", "RICE_POINT_ID / RICE_PAYMENT_KEY 未填（/developer/payments 申请）");
else bad(13, "稻米通道指向真实 xjdao", "RICE_API_BASE_URL=" + (cfg.RICE_API_BASE_URL || "(空)"));

// 14. 真实帖子通道（发帖需要 posts:write + PUBLIC_SITE_URL）
if (!(cfg.XJDAO_SCOPES || "").includes("posts:write")) bad(14, "发帖 scope", "XJDAO_SCOPES 不含 posts:write");
else if (!cfg.PUBLIC_SITE_URL) blocked(14, "发帖 scope", "含 posts:write，但 PUBLIC_SITE_URL 未填（不填也能发，只是不带 article 链接）");
else ok(14, "发帖 scope", "posts:write + PUBLIC_SITE_URL=" + cfg.PUBLIC_SITE_URL);

// 15. 隧道对浏览器的直达性（pinggy 免费版会插一次 Caution 页，记录但不判失败）
if (tunnelOrigin) {
  try {
    const r = await get(tunnelOrigin + "/api/health", {
      headers: {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        accept: "text/html",
      },
    });
    const text = await r.text();
    const interstitial = /pinggy\.web\.debugger|Caution - you are about to visit/i.test(text);
    if (interstitial) ok(15, "隧道浏览器直达", "免费隧道会先插一次 Caution 页（点继续即过），登录回调也会经过它");
    else ok(15, "隧道浏览器直达", "浏览器 UA 直接拿到本站响应，无插页");
  } catch (e) {
    bad(15, "隧道浏览器直达", String(e.message || e).slice(0, 120));
  }
} else blocked(15, "隧道浏览器直达", "无隧道地址");

const total = pass + fail + block;
console.log("");
console.log("结果：" + pass + "/" + total + " PASS · " + fail + " FAIL · " + block + " BLOCKED · " + (Date.now() - T0) + "ms");
if (fail > 0) {
  console.log("有失败项，先按上面的 → 修。");
  process.exit(1);
}
if (block > 0) {
  console.log("静态契约已全部通过；剩下的阻塞项需要用户在 xjdao 后台登记应用/收款应用后回填 .qa/env/real.env。");
  process.exit(2);
}
console.log("全部通过：真实登录链路可以走了。");
process.exit(0);
