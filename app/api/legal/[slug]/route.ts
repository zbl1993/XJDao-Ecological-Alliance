import { NextResponse } from "next/server";
import { getLegalDoc } from "@/lib/legal-content";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const doc = getLegalDoc(slug);
  if (!doc) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  return NextResponse.json({ ok: true, data: doc });
}
