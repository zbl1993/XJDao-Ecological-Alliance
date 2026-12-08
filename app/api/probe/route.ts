import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function decodeCtx(raw: string | undefined) {
  if (!raw) return { present: false };
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
    return { present: true, keys: Object.keys(parsed), siteID: parsed.siteID ?? null, apiURL: parsed.apiURL ?? null, edgeURL: parsed.edgeURL ?? null, hasToken: Boolean(parsed.token), tokenPrefix: typeof parsed.token === "string" ? parsed.token.slice(0, 4) : null };
  } catch (e) {
    return { present: true, decodeError: e instanceof Error ? e.message : String(e), len: raw.length, head: raw.slice(0, 40) };
  }
}

export async function GET(req: Request) {
  const act = new URL(req.url).searchParams.get("act");
  const calls: unknown[] = [];
  const orig = globalThis.fetch;
  globalThis.fetch = (async (u: unknown, init?: unknown) => {
    const url = typeof u === "string" ? u : (u as { url?: string }).url ?? String(u);
    const t0 = Date.now();
    try {
      const res = await orig(u as never, init as never);
      calls.push({ url, status: res.status, ms: Date.now() - t0 });
      return res;
    } catch (e) {
      calls.push({ url, error: e instanceof Error ? e.message : String(e), ms: Date.now() - t0 });
      throw e;
    }
  }) as typeof globalThis.fetch;

  const out: Record<string, unknown> = { ctx: decodeCtx(process.env.NETLIFY_BLOBS_CONTEXT) };
  try {
    const mod = await import("@netlify/blobs");
    out.sdk = "loaded";
    const store = act === "explicit" ? mod.getStore({ name: "eco-alliance-db" }) : mod.getStore({ name: "eco-alliance-db", consistency: "strong" });
    out.store = "created";
    const res = await Promise.race([
      store.get("db.json", { type: "json" }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("read timeout 9s")), 9000)),
    ]);
    out.valueType = res === null ? "null" : typeof res;
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
  } finally {
    globalThis.fetch = orig;
  }
  out.calls = calls;
  return NextResponse.json(out);
}
