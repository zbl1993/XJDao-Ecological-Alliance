import { NextRequest, NextResponse } from "next/server";
import { FARMS } from "@/seed/content";
import { nearbyFarms } from "@/lib/catalog";
import type { Farm } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const scope = sp.get("scope") || "all";
  const adminCode = sp.get("adminCode") || "";
  let items: Farm[];
  if (scope === "csa") items = FARMS.filter((f) => f.csa);
  else if (scope === "nearby") items = nearbyFarms(5);
  else items = FARMS;
  if (adminCode) {
    const parts = adminCode.split(/[/|-]/).filter(Boolean);
    items = items.filter((f) => parts.every((p) => f.province === p || f.city === p || f.district === p));
  }
  return NextResponse.json({
    ok: true,
    data: { items, items2: undefined },
  });
}
