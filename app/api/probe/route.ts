import { NextResponse } from "next/server";
import { ensureFresh, mutate, readDb, dbDebug } from "@/lib/db";

export const dynamic = "force-dynamic";

function keyOk(req: Request): boolean {
  const expected = process.env.DEBUG_STATE_KEY;
  if (!expected) return false;
  const url = new URL(req.url);
  return url.searchParams.get("key") === expected;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const act = url.searchParams.get("act") ?? "read";
  const out: Record<string, unknown> = { act };

  if (act === "state" || act === "faucet" || act === "tamper") {
    if (!keyOk(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    try {
      if (act === "tamper") {
        const attemptId = url.searchParams.get("attemptId") || "";
        const amountRice = url.searchParams.get("amountRice") || "999999";
        let hit = false;
        await mutate((db) => {
          const a = db.paymentAttempts.find((x) => x.id === attemptId);
          if (a) {
            a.amountRice = amountRice;
            hit = true;
          }
        });
        out.tampered = hit;
      }
      if (act === "faucet") {
        const sub = url.searchParams.get("sub") || "aaron";
        const balance = Number(url.searchParams.get("balance") || 10000);
        await mutate((db) => {
          const wallet = db.mock.wallets.find((w) => w.sub === sub);
          if (wallet) {
            wallet.balance = Math.max(wallet.balance, balance);
            wallet.updatedAt = Date.now();
          } else {
            db.mock.wallets.push({ sub, balance, updatedAt: Date.now() });
          }
          const mu = db.mock.users.find((u) => u.sub === sub);
          if (mu) mu.riceBalance = Math.max(mu.riceBalance ?? 0, balance);
        });
      }
      const db = await ensureFresh();
      out.users = db.users.length;
      out.orders = db.orders.map((o) => ({ id: o.id, status: o.status, amountCents: o.amountCents, userId: o.userId, createdAt: o.createdAt }));
      out.deliveries = db.deliveries.map((d) => ({ orderId: d.orderId, transactionId: d.transactionId, at: d.at ?? null }));
      out.intents = db.mock.intents.map((i) => ({ id: i.id, token: i.token, externalOrderId: i.externalOrderId, status: i.status, amount: i.amount, transactionId: i.transactionId }));
      out.wallets = db.mock.wallets.map((w) => ({ sub: w.sub, balance: w.balance }));
      out.paymentAttempts = db.paymentAttempts.map((a) => ({ id: a.id, orderId: a.orderId, createdAt: a.createdAt, ricePaymentId: a.ricePaymentId, amountRice: a.amountRice, status: a.status }));
      out.posts = db.mock.posts.map((p) => ({ uri: p.uri, cid: p.cid, text: p.text, sub: p.sub, createdAt: p.createdAt }));
      out.mock = {
        users: db.mock.users.map((u) => ({ sub: u.sub, handle: u.handle, riceBalance: u.riceBalance })),
        wallets: db.mock.wallets.map((w) => ({ sub: w.sub, balance: w.balance })),
        intents: db.mock.intents.map((i) => ({ id: i.id, token: i.token, externalOrderId: i.externalOrderId, status: i.status, amount: i.amount, transactionId: i.transactionId })),
        posts: db.mock.posts.map((mp) => ({ uri: mp.uri, cid: mp.cid, text: mp.text, sub: mp.sub, createdAt: mp.createdAt })),
      };
      out.activities = db.activities.map((a) => ({ id: a.id, title: a.title, publishStatus: a.publish?.status ?? null, publishUri: a.publish?.uri ?? null }));
    } catch (e) {
      out.error = e instanceof Error ? e.message : String(e);
    }
    out.debug = dbDebug();
    return NextResponse.json(out);
  }

  try {
    if (act === "write") {
      const stamp = Date.now();
      await mutate((d) => {
        (d as unknown as Record<string, unknown>).probeStamp = stamp;
      });
      out.wrote = stamp;
    }
    const db = await ensureFresh();
    const raw = readDb();
    out.users = db.users.length;
    out.orders = db.orders.length;
    out.intents = db.mock?.intents?.length ?? null;
    out.rawIntents = raw.mock?.intents?.length ?? null;
    out.probeStamp = (db as unknown as Record<string, unknown>).probeStamp ?? null;
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
  }
  out.debug = dbDebug();
  return NextResponse.json(out);
}
