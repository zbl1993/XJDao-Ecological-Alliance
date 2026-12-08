import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { updateTicket } from "@/lib/feedback";
import type { FeedbackStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUSES: FeedbackStatus[] = ["pending", "in_progress", "resolved", "closed"];

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { status?: string; reply?: string } | null;
  const status = body?.status as FeedbackStatus;
  if (!STATUSES.includes(status)) return NextResponse.json({ ok: false, error: { code: "invalid_status" } }, { status: 422 });
  const ticket = await updateTicket(id, { status, reply: body?.reply, actorSub: user.sub });
  if (!ticket) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  return NextResponse.json({ ok: true, data: ticket });
}
