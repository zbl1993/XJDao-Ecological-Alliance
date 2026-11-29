import crypto from "node:crypto";

export const b64url = (buf: Buffer): string =>
  buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function newId(prefix = "id_"): string {
  return prefix + crypto.randomBytes(12).toString("hex");
}

/** 按字素截断（中文/emoji 安全），用于发帖正文 280 字素限制 */
export function truncateGraphemes(str: string, max: number): string {
  const chars = Array.from(str);
  if (chars.length <= max) return str;
  return chars.slice(0, max - 1).join("") + "…";
}

export function clampInt(value: unknown, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const i = Math.floor(n);
  if (i < min || i > max) return null;
  return i;
}
