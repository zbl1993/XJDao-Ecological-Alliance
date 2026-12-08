import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { createAddress, listAddresses } from "@/lib/addresses";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  return NextResponse.json({ ok: true, data: { addresses: listAddresses(auth.user.id) } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const receiverName = String(body?.receiverName ?? "").trim();
  const phone = String(body?.phone ?? "").trim();
  const province = String(body?.province ?? "").trim();
  const city = String(body?.city ?? "").trim();
  const district = String(body?.district ?? "").trim();
  const detail = String(body?.detail ?? "").trim();
  if (!receiverName || !phone || !province || !city || !district || !detail) {
    return NextResponse.json({ ok: false, error: { code: "invalid_address", message: "收货人/手机号/省市区/详细地址均为必填" } }, { status: 422 });
  }
  const address = await createAddress(auth.user.id, {
    receiverName,
    phone,
    province,
    city,
    district,
    detail,
    label: typeof body?.label === "string" ? body.label : undefined,
    isDefault: Boolean(body?.isDefault),
  });
  return NextResponse.json({ ok: true, data: address });
}
