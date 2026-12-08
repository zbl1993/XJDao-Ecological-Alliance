import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";

export const dynamic = "force-dynamic";

const KEY = process.env.RICE_PAYMENT_KEY || "mock-rice-key";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const auth = req.headers.get("authorization") || "";
  if (auth !== "Bearer " + KEY) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const db = readDb();
  const intent = db.mock.intents.find((i) => i.id === id);
  if (!intent) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (intent.status === "pending" && intent.expiresAt < Date.now()) {
    await mutate((d) => {
      const i = d.mock.intents.find((x) => x.id === id);
      if (i && i.status === "pending") i.status = "expired";
    });
    intent.status = "expired";
  }
  return NextResponse.json(
    {
      data: {
        id: intent.id,
        external_order_id: intent.externalOrderId,
        amount: intent.amount,
        point_id: intent.pointId,
        status: intent.status,
        transaction_id: intent.transactionId ?? null,
        expires_at: new Date(intent.expiresAt).toISOString(),
      },
    },
    { headers: { "cache-control": "no-store" } },
  );
}
