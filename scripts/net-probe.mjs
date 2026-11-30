#!/usr/bin/env node
/**
 * 网络连通性体检：一条命令看清「哪些目标现在能通」
 *
 * 用法：node scripts/net-probe.mjs
 *
 * 用途：隧道/推送/GitHub 忽然不通时，先跑这个区分「脚本问题」还是「出口网络问题」。
 * 判定口径：TLS 握手成功 = 通；ECONNRESET / 超时 = 被拦或出口不可用。
 */
import net from "node:net";
import tls from "node:tls";

const TARGETS = [
  ["xjdao.net", 443, "乡建DAO（境内，业务必需）"],
  ["www.baidu.com", 443, "境内基线"],
  ["github.com", 443, "GitHub（推送必需）"],
  ["api.github.com", 443, "GitHub API"],
  ["region1.v2.argotunnel.com", 7844, "Cloudflare 隧道（需放通 7844）"],
  ["a.pinggy.io", 443, "pinggy（SSH over 443）"],
  ["connect.ngrok-agent.com", 443, "ngrok"],
  ["localtunnel.me", 443, "localtunnel"],
  ["global.rel.tunnels.api.visualstudio.com", 443, "Microsoft devtunnels"],
];

function tcp(host, port, timeout = 6000) {
  return new Promise((resolve) => {
    const s = net.connect({ host, port, timeout });
    s.on("connect", () => {
      s.destroy();
      resolve(true);
    });
    s.on("timeout", () => {
      s.destroy();
      resolve(false);
    });
    s.on("error", () => resolve(false));
  });
}

function handshake(host, port, timeout = 8000) {
  return new Promise((resolve) => {
    const s = tls.connect({ host, port, servername: host, rejectUnauthorized: false, timeout });
    s.on("secureConnect", () => {
      const v = s.getProtocol() || "TLS";
      s.destroy();
      resolve(v);
    });
    s.on("timeout", () => {
      s.destroy();
      resolve("超时");
    });
    s.on("error", (e) => resolve("ERR " + (e.code || e.message)));
  });
}

const rows = [];
for (const [host, port, note] of TARGETS) {
  const t = await tcp(host, port);
  let status;
  if (!t) status = "✗ TCP 不通";
  else {
    const h = await handshake(host, port);
    status = h.startsWith("TLS") ? "✓ " + h : "✗ " + h;
  }
  rows.push({ 目标: host + ":" + port, 说明: note, 结果: status });
}

const w1 = Math.max(...rows.map((r) => r.目标.length));
const w2 = Math.max(...rows.map((r) => r.说明.length));
console.log("\n网络连通性体检  " + new Date().toLocaleString("zh-CN") + "\n");
for (const r of rows) {
  console.log("  " + r.目标.padEnd(w1) + "   " + r.结果.padEnd(16) + "   " + r.说明);
}

const okGitHub = rows.find((r) => r.目标.startsWith("github.com"))?.结果.startsWith("✓");
const okTunnel = rows.some((r) => r.目标.includes("pinggy") || r.目标.includes("argotunnel") || r.目标.includes("ngrok")) && rows.some((r) => /pinggy|argotunnel|ngrok/.test(r.目标) && r.结果.startsWith("✓"));
console.log("\n结论：");
console.log("  推送 GitHub : " + (okGitHub ? "可以 ✅" : "不行（先修代理/网络）❌"));
console.log("  起公网隧道  : " + (okTunnel ? "可以 ✅" : "不行（所有隧道出口都不通）❌"));
if (!okTunnel && okGitHub === false) {
  console.log("  提示：境内通、境外全 reset，通常是本机代理（OKZ 等）出口失效或规则被清空，先重启代理客户端。");
}
