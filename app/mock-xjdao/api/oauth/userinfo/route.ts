import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  const db = readDb();
  const record = db.mock.tokens.find((t) => t.token === token);
  if (!record || record.expiresAt < Date.now()) {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }
  const user = db.mock.users.find((u) => u.sub === record.sub);
  return NextResponse.json(
    { sub: record.sub, handle: user?.handle ?? record.sub, name: user?.name ?? record.sub },
    { headers: { "cache-control": "no-store" } },
  );
}
