import { NextResponse } from "next/server";
import { ensureFresh, readDb, dbDebug, mutate } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const act = new URL(req.url).searchParams.get("act");
  const out: Record<string, unknown> = { debug: dbDebug() };
  try {
    if (act === "write") {
      const stamp = Date.now();
      await mutate((db) => {
        (db as unknown as Record<string, unknown>).probeStamp = stamp;
      });
      out.wrote = stamp;
    }
    const db = await ensureFresh();
    out.users = db.users.length;
    out.probeStamp = (db as unknown as Record<string, unknown>).probeStamp ?? null;
    out.debugAfter = dbDebug();
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
    out.stack = e instanceof Error ? (e.stack || "").split("\n").slice(0, 6) : [];
  }
  return NextResponse.json(out);
}
