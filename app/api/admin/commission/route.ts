import { NextRequest, NextResponse } from "next/server";
import { commissionRows, commissionTotals, currentMonthKey } from "@/lib/commission";
import { readDb, ensureFresh } from "@/lib/db";
import { isAdminSub } from "@/lib/admin";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return NextResponse.json({ ok: false, error: { code: "forbidden", message: "仅联盟运营可查看佣金台账" } }, { status: 403 });
  }
  const month = req.nextUrl.searchParams.get("month") || currentMonthKey();
  const rows = commissionRows(db.orders, month);
  return NextResponse.json({ ok: true, data: { month, rows, totals: commissionTotals(rows) } });
}
