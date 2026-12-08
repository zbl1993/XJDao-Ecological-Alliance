import { NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { quotaOverview } from "@/lib/quota";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return NextResponse.json({ ok: false, error: { code: "forbidden", message: "仅联盟运营可查看额度" } }, { status: 403 });
  }
  return NextResponse.json({ ok: true, data: quotaOverview() });
}
