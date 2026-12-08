import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { currentMonthKey, findSettlement, listSettlements, refreshSettlement } from "@/lib/commission";

export const dynamic = "force-dynamic";

async function adminUser() {
  const session = await currentSession();
  if (!session?.userId) return { error: NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 }) };
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return { error: NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 }) };
  }
  return { user };
}

export async function GET(req: NextRequest) {
  await ensureFresh();
  const auth = await adminUser();
  if (auth.error) return auth.error;
  const month = req.nextUrl.searchParams.get("month") || currentMonthKey();
  const settlement = findSettlement(month);
  return NextResponse.json({ ok: true, data: { month, settlement: settlement ?? null, settlements: listSettlements() } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = await adminUser();
  if (auth.error) return auth.error;
  const month = req.nextUrl.searchParams.get("month") || currentMonthKey();
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ ok: false, error: { code: "bad_month", message: "月份格式应为 YYYY-MM" } }, { status: 422 });
  }
  const settlement = await refreshSettlement(month, auth.user?.sub);
  return NextResponse.json({ ok: true, data: settlement });
}
