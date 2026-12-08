import { NextRequest, NextResponse } from "next/server";
import { mutate, ensureFresh } from "@/lib/db";
import { SID_COOKIE, clearSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const sid = req.cookies.get(SID_COOKIE)?.value;
  if (sid) {
    await mutate((db) => {
      const idx = db.sessions.findIndex((s) => s.id === sid);
      if (idx >= 0) db.sessions.splice(idx, 1);
    });
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
