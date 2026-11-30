import fs from "node:fs";
import path from "node:path";

/**
 * 真实接入调试日志：只记事件与标识前缀，**不记 token / secret / code 全文**。
 * 落在 .qa/log/auth.log（.qa/ 已 gitignore），便于排查隧道/回调这种跨进程问题。
 */
export function authLog(event: string, data: Record<string, unknown> = {}): void {
  try {
    const dir = path.join(process.cwd(), ".qa", "log");
    fs.mkdirSync(dir, { recursive: true });
    const line = JSON.stringify({ at: new Date().toISOString(), event, ...data });
    fs.appendFileSync(path.join(dir, "auth.log"), line + "\n", "utf8");
  } catch {
    /* 日志失败不能影响主流程 */
  }
}

export function shortId(v: string | null | undefined, n = 8): string | null {
  if (!v) return null;
  return v.slice(0, n);
}
