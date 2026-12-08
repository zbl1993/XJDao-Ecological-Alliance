import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { requestBase } from "@/lib/base";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const form = await req.formData().catch(() => null);
  const sub = String(form?.get("sub") || "aaron");
  const redirectTo = String(form?.get("redirect") || "/mock-xjdao/feed");
  const db = readDb();
  const user = db.mock.users.find((u) => u.sub === sub);
  if (!user) return NextResponse.json({ error: "unknown_sub" }, { status: 400 });
  await mutate((d) => {
    const w = d.mock.wallets.find((x) => x.sub === sub);
    if (w) {
      w.balance += 100;
      w.updatedAt = Date.now();
    }
    const mu = d.mock.users.find((u) => u.sub === sub);
    if (mu && w) mu.riceBalance = w.balance;
  });
  const target = redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/mock-xjdao/feed";
  return NextResponse.redirect(new URL(target, requestBase(req)), 302);
}
