import { NextResponse } from "next/server";
import { ensureFresh, readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const out: Record<string, unknown> = {
    node: process.version,
    netlify: process.env.NETLIFY ?? null,
    url: process.env.URL ?? null,
    dbBackend: process.env.DB_BACKEND ?? null,
    hasSecret: Boolean(process.env.SESSION_SECRET),
    cwd: process.cwd(),
  };
  try {
    const db = await ensureFresh();
    out.ensureFresh = "ok";
    out.users = db.users.length;
    out.orders = db.orders.length;
  } catch (e) {
    out.ensureFresh = "error";
    out.ensureFreshMessage = e instanceof Error ? e.message : String(e);
    out.ensureFreshStack = e instanceof Error ? (e.stack || "").split("\n").slice(0, 6) : null;
  }
  try {
    out.readDbUsers = readDb().users.length;
  } catch (e) {
    out.readDbError = e instanceof Error ? e.message : String(e);
  }
  try {
    const mod = await Promise.race([
      import("@netlify/blobs"),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("import timeout")), 2500)),
    ]);
    out.blobsModule = "loaded";
    out.blobsKeys = Object.keys(mod).slice(0, 8);
    try {
      const store = mod.getStore({ name: "eco-alliance-db", consistency: "strong" });
      out.store = "created";
      const v = await store.get("db.json", { type: "json" });
      out.blobValue = v ? "present" : "empty";
    } catch (e) {
      out.storeError = e instanceof Error ? e.message : String(e);
    }
  } catch (e) {
    out.blobsModule = "error";
    out.blobsError = e instanceof Error ? e.message : String(e);
  }
  return NextResponse.json(out);
}
