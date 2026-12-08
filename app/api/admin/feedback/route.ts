import { NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { listAllTickets } from "@/lib/feedback";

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
  return NextResponse.json({ ok: true, data: { tickets: listAllTickets() } });
}
