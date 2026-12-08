import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { createCase, listCases } from "@/lib/cases";
import type { CaseTargetType, CaseTrigger } from "@/lib/types";

export const dynamic = "force-dynamic";

const TARGETS: CaseTargetType[] = ["farm", "product", "review", "activity"];
const TRIGGERS: CaseTrigger[] = ["rule", "report", "manual"];

async function adminUser() {
  const session = await currentSession();
  if (!session?.userId) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  return user && isAdminSub(user.sub) ? user : null;
}

export async function GET(req: NextRequest) {
  await ensureFresh();
  const user = await adminUser();
  if (!user) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  const farmId = req.nextUrl.searchParams.get("farmId") || undefined;
  return NextResponse.json({ ok: true, data: { cases: listCases(farmId) } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const user = await adminUser();
  if (!user) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  const body = (await req.json().catch(() => null)) as
    | { targetType?: string; targetId?: string; farmId?: string; trigger?: string; reason?: string }
    | null;
  const targetType = body?.targetType as CaseTargetType;
  const trigger = (body?.trigger ?? "manual") as CaseTrigger;
  const targetId = String(body?.targetId ?? "").trim();
  const reason = String(body?.reason ?? "").trim();
  if (!TARGETS.includes(targetType) || !TRIGGERS.includes(trigger) || !targetId || reason.length < 5) {
    return NextResponse.json({ ok: false, error: { code: "invalid_case", message: "目标/触发方式/原因（≥5 字）必填" } }, { status: 422 });
  }
  const record = await createCase({ targetType, targetId, farmId: body?.farmId, trigger, reason, actorSub: user.sub });
  return NextResponse.json({ ok: true, data: record }, { status: 201 });
}
