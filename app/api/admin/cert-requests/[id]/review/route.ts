import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { ensureFarmOverrides, updateFarmOverride } from "@/lib/market";
import { currentSession } from "@/lib/session";
import { isAdminSub } from "@/lib/admin";
import { FARMS } from "@/seed/content";
import type { FarmCertification, FarmOverride } from "@/lib/types";
import { appendCertificationHistory } from "@/lib/certifications";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) {
    return NextResponse.json({ ok: false, error: { code: "forbidden", message: "仅联盟运营账号可审核" } }, { status: 403 });
  }
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { decision?: string; reason?: string } | null;
  const decision = body?.decision;
  if (decision !== "approve" && decision !== "reject") {
    return NextResponse.json({ ok: false, error: { code: "invalid_decision" } }, { status: 422 });
  }
  const record = db.certRequests.find((r) => r.id === id);
  if (!record) return NextResponse.json({ ok: false, error: { code: "not_found" } }, { status: 404 });
  if (record.status !== "pending") {
    return NextResponse.json({ ok: false, error: { code: "already_reviewed", message: "该申请已审核" } }, { status: 409 });
  }

  ensureFarmOverrides();
  const farm = FARMS.find((f) => f.id === record.farmId);
  if (!farm) return NextResponse.json({ ok: false, error: { code: "farm_not_found" } }, { status: 404 });

  let newCerts: FarmCertification[] | null = null;
  if (decision === "approve") {
    const cert: FarmCertification = {
      id: "cert_" + record.id,
      kind: record.kind,
      certNo: record.certNo,
      issuer: record.issuer,
      validFrom: record.validFrom,
      validTo: record.validTo,
      fileUrl: "/api/cert-requests/" + record.id + "/file",
      status: "approved",
    };
    newCerts = [...farm.certifications.filter((c) => c.id !== cert.id), cert];
  }

  await mutate((d) => {
    const target = d.certRequests.find((r) => r.id === id);
    if (!target) return;
    target.status = decision === "approve" ? "approved" : "rejected";
    target.reviewedAt = Date.now();
    target.reviewerSub = user.sub;
    if (decision === "reject") target.rejectReason = body?.reason?.slice(0, 200) || "材料不完整";
    if (newCerts) {
      const existing = d.farmOverrides.find((o) => o.farmId === record.farmId);
      if (existing) existing.certifications = newCerts;
      else {
        const override: FarmOverride = { farmId: record.farmId, marketChoice: farm.marketChoice, certifications: newCerts };
        d.farmOverrides.push(override);
      }
    }
    appendCertificationHistory(d, {
      farmId: record.farmId,
      requestId: record.id,
      action: decision === "approve" ? "approved" : "rejected",
      at: target.reviewedAt ?? Date.now(),
      actorSub: user.sub,
      note: target.rejectReason,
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
  if (newCerts) updateFarmOverride(record.farmId, { certifications: newCerts });

  return NextResponse.json({ ok: true, data: { id, status: decision === "approve" ? "approved" : "rejected", farmId: record.farmId } });
}
