import { NextResponse } from "next/server";
import { ensureFresh, readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await ensureFresh();
    let rdc = -1;
    let rdErr: string | null = null;
    try {
      rdc = readDb().users.length;
    } catch (e) {
      rdErr = e instanceof Error ? e.message : String(e);
    }
    return NextResponse.json({ ok: true, users: db.users.length, readDbUsers: rdc, rdErr });
  } catch (e) {
    return NextResponse.json(
      { ok: false, msg: e instanceof Error ? e.message : String(e), stack: e instanceof Error ? (e.stack || "").split("\n").slice(0, 8) : [] },
      { status: 500 },
    );
  }
}
