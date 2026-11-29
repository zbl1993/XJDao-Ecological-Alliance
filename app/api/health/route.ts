import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { mode } from "@/lib/xjdao";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    readDb();
    return NextResponse.json({
      ok: true,
      mode: mode(),
      time: new Date().toISOString(),
      db: "ok",
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, mode: mode(), time: new Date().toISOString(), db: "error", error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
