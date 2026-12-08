import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { listNotifications, markAllRead, unreadCount } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const items = listNotifications(auth.user.id);
  return NextResponse.json({
    ok: true,
    data: { items, unread: items.filter((n) => !n.readAt).length, total: items.length },
  });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as { action?: string } | null;
  if (body?.action !== "read_all") {
    return NextResponse.json({ ok: false, error: { code: "bad_action", message: "不支持的操作" } }, { status: 422 });
  }
  const changed = await markAllRead(auth.user.id);
  return NextResponse.json({ ok: true, data: { changed, unread: unreadCount(auth.user.id) } });
}
