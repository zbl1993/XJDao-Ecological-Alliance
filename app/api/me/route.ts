import { NextResponse } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { mode } from "@/lib/xjdao";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureFresh();
  const session = await currentSession();
  const db = readDb();
  const user = session?.userId ? db.users.find((u) => u.id === session.userId) : null;
  if (!session || !user) {
    return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "未登录" } }, { status: 401 });
  }
  const orders = db.orders
    .filter((o) => o.userId === user.id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 10)
    .map((o) => ({
      id: o.id,
      status: o.status,
      amountCents: o.amountCents,
      createdAt: o.createdAt,
      paidAt: o.paidAt ?? null,
      transactionId: o.transactionId,
      deliveryCount: db.deliveries.filter((d) => d.orderId === o.id).length,
      lastVerification: o.lastVerification ?? null,
    }));
  return NextResponse.json({
    ok: true,
    data: {
      handle: user.handle,
      sub: user.sub,
      displayName: user.displayName,
      loginChannel: "乡建DAO",
      scopes: session.scopes,
      tokenExpiresAt: session.tokenExpiresAt,
      mode: mode(),
      orders,
    },
  });
}
