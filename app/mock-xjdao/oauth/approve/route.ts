import { NextRequest, NextResponse } from "next/server";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { randomToken } from "@/lib/util";
import { platformBase } from "@/lib/base";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const clientId = String(form.get("client_id") || "");
  const redirectUri = String(form.get("redirect_uri") || "");
  const state = String(form.get("state") || "");
  const scope = String(form.get("scope") || "");
  const challenge = String(form.get("code_challenge") || "");
  const sub = String(form.get("sub") || "");
  const decision = String(form.get("decision") || "approve");

  const expectedClient = process.env.XJDAO_CLIENT_ID || "mock-client";
  const deployBase = platformBase();
  const expectedRedirect =
    process.env.XJDAO_REDIRECT_URI ||
    (deployBase ? deployBase + "/api/auth/xjdao/callback" : "http://127.0.0.1:3000/api/auth/xjdao/callback");
  if (clientId !== expectedClient) {
    return NextResponse.json({ error: "invalid_client" }, { status: 400 });
  }
  let redirect: URL;
  try {
    redirect = new URL(redirectUri);
  } catch {
    return NextResponse.json({ error: "invalid_redirect_uri" }, { status: 400 });
  }
  if (redirectUri !== expectedRedirect) {
    return NextResponse.json({ error: "invalid_redirect_uri" }, { status: 400 });
  }

  if (decision !== "approve") {
    redirect.searchParams.set("error", "access_denied");
    if (state) redirect.searchParams.set("state", state);
    return NextResponse.redirect(redirect, 302);
  }

  const db = readDb();
  if (!db.mock.users.find((u) => u.sub === sub)) {
    return NextResponse.json({ error: "invalid_sub" }, { status: 400 });
  }
  if (!challenge) {
    return NextResponse.json({ error: "invalid_request", error_description: "code_challenge required" }, { status: 400 });
  }

  const code = randomToken(18);
  const scopes = scope.split(/\s+/).filter(Boolean);
  await mutate((d) => {
    d.mock.codes.push({
      code,
      sub,
      challenge,
      clientId,
      redirectUri,
      scopes,
      used: false,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
  });

  redirect.searchParams.set("code", code);
  if (state) redirect.searchParams.set("state", state);
  return NextResponse.redirect(redirect, 302);
}
