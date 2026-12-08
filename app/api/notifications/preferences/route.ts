import { NextRequest, NextResponse } from "next/server";
import { ensureFresh } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { effectivePreferences, setPreference } from "@/lib/notifications";
import type { NotificationChannel, NotificationPreferenceType } from "@/lib/types";

export const dynamic = "force-dynamic";

const CHANNELS: NotificationChannel[] = ["inbox", "sms", "push"];
const TYPES: NotificationPreferenceType[] = ["all", "payment", "logistics", "aftersales", "system"];

export async function GET() {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const rows = effectivePreferences(auth.user.id);
  const matrix = CHANNELS.map((channel) => ({
    channel,
    prefs: TYPES.map((type) => ({
      type,
      enabled: rows.find((p) => p.channel === channel && p.type === type)?.enabled ?? true,
    })),
  }));
  return NextResponse.json({ ok: true, data: { rows, matrix } });
}

export async function POST(req: NextRequest) {
  await ensureFresh();
  const auth = await currentUser();
  if (!auth) return NextResponse.json({ ok: false, error: { code: "unauthorized" } }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { channel?: string; type?: string; enabled?: boolean } | null;
  const channel = body?.channel as NotificationChannel;
  const type = body?.type as NotificationPreferenceType;
  if (!CHANNELS.includes(channel) || !TYPES.includes(type) || typeof body?.enabled !== "boolean") {
    return NextResponse.json({ ok: false, error: { code: "bad_request", message: "channel/type/enabled 不合法" } }, { status: 422 });
  }
  const record = await setPreference(auth.user.id, channel, type, body.enabled);
  return NextResponse.json({ ok: true, data: record });
}
