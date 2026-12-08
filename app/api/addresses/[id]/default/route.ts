import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { setDefaultAddress } from "@/lib/addresses";

export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const { id } = await ctx.params;
  const address = await setDefaultAddress(auth.user.id, id);
  if (!address) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  return NextResponse.json({ ok: true, data: address });
}
