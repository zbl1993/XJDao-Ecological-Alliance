import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { listSearchAliases, upsertSearchAlias } from "@/lib/aliases";

export const dynamic = "force-dynamic";

async function adminUser() {
  const session = await currentSession();
  if (!session?.userId) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  return user && isAdminSub(user.sub) ? user : null;
}

export async function GET() {
  await ensureFresh();
  const user = await adminUser();
  if (!user) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  return NextResponse.json({ ok: true, data: { aliases: listSearchAliases() } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const user = await adminUser();
  if (!user) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { alias?: string; targets?: string[]; enabled?: boolean; weight?: number } | null;
  const alias = String(body?.alias ?? "").trim();
  if (!alias) return NextResponse.json({ ok: false, error: { code: "alias_required", message: "别名不能为空" } }, { status: 422 });
  const record = await upsertSearchAlias({ alias, targets: body?.targets, enabled: body?.enabled, weight: body?.weight });
  return NextResponse.json({ ok: true, data: record });
}
