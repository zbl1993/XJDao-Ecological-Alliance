import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { canEco, effectiveMarket, ensureFarmOverrides, updateFarmOverride } from "@/lib/market";
import { currentSession } from "@/lib/session";
import { FARMS } from "@/seed/content";
import type { FarmOverride } from "@/lib/types";
import { appendCertificationHistory } from "@/lib/certifications";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ farmId: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const { farmId } = await ctx.params;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  ensureFarmOverrides();
  const farm = FARMS.find((f) => f.id === farmId);
  if (!user || !farm) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  if (farm.ownerSub !== user.sub) return NextResponse.json({ ok: false, error: { code: "forbidden", message: "只能切换自己名下农场的市场" } }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { market?: string; confirmed?: boolean } | null;
  const target = body?.market;
  if (target !== "eco" && target !== "rural") {
    return NextResponse.json({ ok: false, error: { code: "invalid_market" } }, { status: 422 });
  }
  if (target === "eco" && !canEco(farm)) {
    return NextResponse.json(
      { ok: false, error: { code: "need_certification", message: "该农场尚无有效认证，不能上架生态市场；请先提交资质并等待审核通过" } },
      { status: 422 },
    );
  }

  await mutate((d) => {
    const existing = d.farmOverrides.find((o) => o.farmId === farmId);
    const from = existing?.marketChoice ?? farm.marketChoice;
    if (existing) existing.marketChoice = target;
    else {
      const override: FarmOverride = { farmId, marketChoice: target, certifications: farm.certifications };
      d.farmOverrides.push(override);
    }
    appendCertificationHistory(d, {
      farmId,
      action: "market_switched",
      actorSub: user.sub,
      meta: { from, to: target },
    });
  });
  updateFarmOverride(farmId, { marketChoice: target });

  return NextResponse.json({
    ok: true,
    data: { farmId, marketChoice: target, market: effectiveMarket(farm), canEco: canEco(farm) },
  });
}
