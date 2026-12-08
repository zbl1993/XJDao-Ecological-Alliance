import { NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { isAdminSub } from "@/lib/admin";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  }
  return NextResponse.json({
    ok: true,
    data: { items: db.afterSales.slice().sort((a, b) => b.createdAt - a.createdAt) },
  });
}
