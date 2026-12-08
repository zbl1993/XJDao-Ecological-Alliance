import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { listLegalDocuments } from "@/lib/legal-content";
import type { LegalSection } from "@/lib/types";

export const dynamic = "force-dynamic";

async function adminUser() {
  const session = await currentSession();
  if (!session?.userId) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  return user && isAdminSub(user.sub) ? user : null;
}

export async function GET() {
  await ensureFresh();
  const user = await adminUser();
  if (!user) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  return NextResponse.json({ ok: true, data: { documents: listLegalDocuments() } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const user = await adminUser();
  if (!user) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  const body = (await req.json().catch(() => null)) as
    | { slug?: string; title?: string; version?: string; updatedAt?: string; intro?: string; sections?: LegalSection[]; status?: "draft" | "published" | "archived" }
    | null;
  const slug = String(body?.slug ?? "").trim();
  if (!slug) return NextResponse.json({ ok: false, error: { code: "slug_required", message: "slug 不能为空" } }, { status: 422 });
  if (body?.sections && !Array.isArray(body.sections)) {
    return NextResponse.json({ ok: false, error: { code: "bad_sections", message: "sections 必须是数组" } }, { status: 422 });
  }
  const updated = await mutate((db) => {
    const doc = db.legalDocuments.find((d) => d.slug === slug);
    if (!doc) return null;
    if (typeof body?.title === "string") doc.title = body.title;
    if (typeof body?.version === "string") doc.version = body.version;
    if (typeof body?.updatedAt === "string") doc.updatedAt = body.updatedAt;
    if (typeof body?.intro === "string") doc.intro = body.intro;
    if (Array.isArray(body?.sections)) doc.sections = body.sections;
    if (body?.status) doc.status = body.status;
    doc.updatedBy = user.sub;
    doc.effectiveAt = Date.now();
    return doc;
  });
  if (!updated) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  return NextResponse.json({ ok: true, data: updated });
}
