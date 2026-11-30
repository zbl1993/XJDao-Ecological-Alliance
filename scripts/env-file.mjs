#!/usr/bin/env node
/**
 * 极简 .env 读写工具（供真实连接脚本共用）
 * - parseEnv(text)  -> { KEY: value }
 * - loadEnvFile(p)  -> 解析 + {TUNNEL_ORIGIN} 模板替换
 * - upsertEnv(text, key, value) -> 替换或追加一行
 * - mask(value)     -> 日志脱敏（只露头尾）
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const QA_ENV_DIR = path.join(ROOT, ".qa", "env");
export const REAL_ENV_PATH = path.join(QA_ENV_DIR, "real.env");
export const TUNNEL_JSON_PATH = path.join(QA_ENV_DIR, "tunnel.json");

export function parseEnv(text) {
  const out = {};
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/** 解析模板变量：值里的 {TUNNEL_ORIGIN} 会被替换；支持再套一层展开。 */
export function expandTemplates(env) {
  const tunnel = (env.TUNNEL_ORIGIN || "").replace(/\/+$/, "");
  const out = {};
  for (const [key, value] of Object.entries(env)) {
    out[key] = String(value).replace(/\{TUNNEL_ORIGIN\}/g, tunnel);
  }
  // URL 型值统一去掉尾部斜杠（拼接时不会出现双斜杠）
  for (const key of Object.keys(out)) {
    if (/^(APP_BASE_URL|XJDAO_FRONTEND_ORIGIN|XJDAO_API_ORIGIN|XJDAO_REDIRECT_URI|RICE_API_BASE_URL|RICE_CHECKOUT_ORIGIN|RICE_RETURN_URL|TUNNEL_ORIGIN)$/.test(key)) {
      out[key] = out[key].replace(/\/+$/, "");
    }
  }
  return out;
}

export function loadEnvFile(filePath = REAL_ENV_PATH) {
  if (!fs.existsSync(filePath)) return null;
  const raw = parseEnv(fs.readFileSync(filePath, "utf8"));
  return expandTemplates(raw);
}

export function upsertEnv(text, key, value) {
  const re = new RegExp("^" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=.*$", "m");
  if (re.test(text)) return text.replace(re, key + "=" + value);
  const suffix = text.endsWith("\n") ? "" : "\n";
  return text + suffix + key + "=" + value + "\n";
}

export function setEnvValues(filePath, pairs) {
  let text = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  for (const [key, value] of Object.entries(pairs)) text = upsertEnv(text, key, value ?? "");
  fs.writeFileSync(filePath, text, "utf8");
  return filePath;
}

export function mask(value) {
  const v = String(value ?? "");
  if (!v) return "(空)";
  if (v.length <= 8) return v.slice(0, 2) + "***";
  return v.slice(0, 4) + "***" + v.slice(-4) + " (" + v.length + " 字符)";
}

export function readTunnelInfo() {
  if (!fs.existsSync(TUNNEL_JSON_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(TUNNEL_JSON_PATH, "utf8"));
  } catch {
    return null;
  }
}
