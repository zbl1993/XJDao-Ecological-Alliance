import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { quoteOrderItems } from "@/lib/shipping";
import { buildOrderItems } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const body = (await req.json().catch(() => null)) as { items?: unknown } | null;
  const built = buildOrderItems(body?.items);
  if (!built.ok) {
    return NextResponse.json({ ok: false, error: { code: built.code } }, { status: 422 });
  }
  const quote = quoteOrderItems(built.items);
  return NextResponse.json({ ok: true, data: quote });
}
