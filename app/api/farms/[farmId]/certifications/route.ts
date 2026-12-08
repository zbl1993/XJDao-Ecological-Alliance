import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { ensureFarmOverrides } from "@/lib/market";
import { currentSession } from "@/lib/session";
import { newId } from "@/lib/util";
import { FARMS } from "@/seed/content";
import type { CertRequest } from "@/lib/types";
import { appendCertificationHistory } from "@/lib/certifications";

export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export async function GET(_req: NextRequest, ctx: { params: Promise<{ farmId: string }> }) {
  await ensureFresh();
  const { farmId } = await ctx.params;
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  const farm = FARMS.find((f) => f.id === farmId);
  if (!user || !farm) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  if (farm.ownerSub !== user.sub) return NextResponse.json({ ok: false, error: { code: "forbidden" } }, { status: 403 });
  return NextResponse.json({
    ok: true,
    data: { requests: db.certRequests.filter((r) => r.farmId === farmId).sort((a, b) => b.submittedAt - a.submittedAt) },
  });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ farmId: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized", message: "请先登录" } }, { status: 401 });
  const { farmId } = await ctx.params;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  ensureFarmOverrides();
  const farm = FARMS.find((f) => f.id === farmId);
  if (!user || !farm) return NextResponse.json({ ok: false, error: { code: "not_found", message: "农场不存在" } }, { status: 404 });
  if (farm.ownerSub !== user.sub) return NextResponse.json({ ok: false, error: { code: "forbidden", message: "只能为自己名下的农场上传资质" } }, { status: 403 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ ok: false, error: { code: "bad_request", message: "请使用表单上传" } }, { status: 400 });
  const file = form.get("file");
  const kind = String(form.get("kind") || "alliance");
  const certNo = String(form.get("certNo") || "").trim();
  const issuer = String(form.get("issuer") || "生态联盟").trim();
  const validFrom = String(form.get("validFrom") || "").trim();
  const validTo = String(form.get("validTo") || "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: { code: "file_required", message: "请上传证件扫描件" } }, { status: 422 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ ok: false, error: { code: "bad_file_type", message: "仅支持 PDF / JPG / PNG / WebP" } }, { status: 422 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ ok: false, error: { code: "file_too_large", message: "文件不能超过 5MB" } }, { status: 422 });
  }
  if (!certNo || !validFrom || !validTo) {
    return NextResponse.json({ ok: false, error: { code: "invalid_form", message: "证书编号与有效期必填" } }, { status: 422 });
  }

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const id = newId("certreq_");
  const storedName = id + "." + (file.name.split(".").pop() || "pdf").toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(UPLOAD_DIR, storedName), buffer);

  const record: CertRequest = {
    id,
    farmId,
    sub: user.sub,
    kind: kind === "organic" ? "organic" : "alliance",
    certNo,
    issuer,
    validFrom,
    validTo,
    fileName: file.name,
    fileSize: file.size,
    storedName,
    status: "pending",
    submittedAt: Date.now(),
  };
  await mutate((d) => {
    d.certRequests.push(record);
    appendCertificationHistory(d, {
      farmId,
      requestId: id,
      action: "submitted",
      at: record.submittedAt,
      actorSub: user.sub,
      snapshot: {
        kind: record.kind,
        certNo: record.certNo,
        issuer: record.issuer,
        validFrom: record.validFrom,
        validTo: record.validTo,
        fileName: record.fileName,
        fileSize: record.fileSize,
      },
    });
  });

  return NextResponse.json({ ok: true, data: { requestId: id, status: "pending" } });
}
