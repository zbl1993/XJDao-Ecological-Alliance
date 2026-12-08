import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { FARMS } from "@/seed/content";

export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

const MIME: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const { id } = await ctx.params;
  const db = readDb();
  const record = db.certRequests.find((r) => r.id === id);
  if (!record) return new Response("not found", { status: 404 });
  const session = await currentSession();
  const user = session?.userId ? db.users.find((u) => u.id === session.userId) : null;
  const farm = FARMS.find((f) => f.id === record.farmId);
  const canRead = (user && (user.sub === record.sub || isAdminSub(user.sub))) || false;
  if (!canRead || !farm) return new Response("forbidden", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  const ext = record.storedName.split(".").pop() || "pdf";
  const filePath = path.join(UPLOAD_DIR, record.storedName);
  if (!fs.existsSync(filePath)) return new Response("file missing", { status: 404 });
  return new Response(fs.readFileSync(filePath), {
    headers: { "content-type": MIME[ext] ?? "application/octet-stream", "cache-control": "private, no-store" },
  });
}
