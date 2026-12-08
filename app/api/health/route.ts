import { NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { configIssues, mode } from "@/lib/xjdao";
import { riceConfigIssues, riceMode } from "@/lib/rice";

export const dynamic = "force-dynamic";

/**
 * 健康检查 + 配置体检。
 * issues 只列「哪一项没配好」，不含任何密钥，可以安全地给前端/验收脚本读。
 */
export async function GET() {
  try {
    await ensureFresh();
    readDb();
    const issues = [...configIssues(), ...riceConfigIssues()];
    return NextResponse.json({
      ok: true,
      mode: mode(),
      riceMode: riceMode(),
      time: new Date().toISOString(),
      db: "ok",
      config: {
        xjdaoFront: process.env.XJDAO_FRONTEND_ORIGIN || null,
        redirect: process.env.XJDAO_REDIRECT_URI || null,
        scopes: process.env.XJDAO_SCOPES || "identity profile posts:write",
        issues,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, mode: mode(), time: new Date().toISOString(), db: "error", error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
