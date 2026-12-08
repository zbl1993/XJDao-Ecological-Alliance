import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { randomToken } from "@/lib/util";
import { requestBase } from "@/lib/base";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  await ensureFresh();
  const { token } = await ctx.params;
  const origin = requestBase(req);
  const returnUrl = process.env.RICE_RETURN_URL || origin + "/rice/return";
  const db = readDb();
  const intent = db.mock.intents.find((i) => i.token === token);
  if (!intent) {
    return NextResponse.redirect(new URL("/me?pay_error=unknown_intent", origin), 302);
  }

  const session = await currentSession();
  const db2 = readDb();
  const payer = session?.userId ? db2.users.find((u) => u.id === session.userId) : null;
  const sub = payer?.sub ?? "aaron";

  if (intent.status === "succeeded") {
    const u = new URL(returnUrl);
    u.searchParams.set("rice_order_id", intent.id);
    return NextResponse.redirect(u, 302);
  }
  const expired = intent.expiresAt < Date.now();
  if (expired || intent.status === "expired") {
    await mutate((d) => {
      const i = d.mock.intents.find((x) => x.id === intent.id);
      if (i && i.status === "pending") i.status = "expired";
    });
    return NextResponse.redirect(new URL("/point-checkout/" + token + "?error=expired", origin), 302);
  }

  const amount = Number(intent.amount);
  const wallet = db2.mock.wallets.find((w) => w.sub === sub);
  const balance = wallet?.balance ?? 0;
  if (!wallet || !Number.isFinite(amount) || balance < amount) {
    return NextResponse.redirect(new URL("/point-checkout/" + token + "?error=insufficient", origin), 302);
  }

  const tx = "txn_" + randomToken(9).replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);
  await mutate((d) => {
    const w = d.mock.wallets.find((x) => x.sub === sub);
    if (w) {
      w.balance = w.balance - amount;
      w.updatedAt = Date.now();
    }
    const mu = d.mock.users.find((u) => u.sub === sub);
    if (mu) mu.riceBalance = w?.balance ?? mu.riceBalance;
    const i = d.mock.intents.find((x) => x.id === intent.id);
    if (i) {
      i.status = "succeeded";
      i.transactionId = tx;
      i.paidAt = Date.now();
    }
  });

  const u = new URL(returnUrl);
  u.searchParams.set("rice_order_id", intent.id);
  return NextResponse.redirect(u, 302);
}
