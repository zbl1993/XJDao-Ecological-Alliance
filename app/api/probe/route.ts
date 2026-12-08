import { NextResponse } from "next/server";
import { ensureFresh, mutate, dbDebug, readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const act = new URL(req.url).searchParams.get("act") ?? "read";
  const out: Record<string, unknown> = { act };
  try {
    const db = act === "write" ? await (async () => { const stamp = Date.now(); await mutate((d) => { (d as unknown as Record<string, unknown>).probeStamp = stamp; }); return await ensureFresh(); })() : await ensureFresh();
    const raw = readDb();
    out.users = db.users.length;
    out.orders = db.orders.length;
    out.intents = db.mock?.intents?.length ?? null;
    out.intentTokens = (db.mock?.intents ?? []).slice(-3).map((i: { token?: string; status?: string }) => (i.token ?? "").slice(0, 10) + ":" + (i.status ?? ""));
    out.rawIntents = raw.mock?.intents?.length ?? null;
    out.probeStamp = (db as unknown as Record<string, unknown>).probeStamp ?? null;
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
  }
  out.debug = dbDebug();
  return NextResponse.json(out);
}
