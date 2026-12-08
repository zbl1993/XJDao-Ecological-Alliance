import { NextRequest, NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const sp = req.nextUrl.searchParams;
  const scope = sp.get("scope") || "all";
  const farmId = sp.get("farmId") || "";
  const db = readDb();
  let items = db.activities.slice();
  if (scope === "alliance") items = items.filter((a) => a.scope === "alliance");
  else if (scope === "farm") items = items.filter((a) => a.scope === "farm");
  if (farmId) items = items.filter((a) => a.farmId === farmId);
  items.sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
  return NextResponse.json({ ok: true, data: { items } });
}
