import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { getFarm, getShare, shareDeliveryPeriods, toFarmData } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const { id } = await ctx.params;
  const share = getShare(id);
  if (!share) {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "份额不存在" } }, { status: 404 });
  }
  const farm = getFarm(share.farmId);
  return NextResponse.json({
    ok: true,
    data: {
      share,
      farm: farm ? toFarmData(farm) : null,
      periods: shareDeliveryPeriods(share.id),
    },
  });
}
