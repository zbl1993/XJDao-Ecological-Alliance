import { NextResponse } from "next/server";
import { ensureFresh, mutate, dbDebug } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const act = new URL(req.url).searchParams.get("act") ?? "read";
  const out: Record<string, unknown> = { act };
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
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
  }
  out.debug = dbDebug();
  return NextResponse.json(out);
}
