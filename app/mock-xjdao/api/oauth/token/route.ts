import { NextRequest, NextResponse } from "next/server";
import { b64url } from "@/lib/util";
import crypto from "node:crypto";
import { mutate, readDb, ensureFresh } from "@/lib/db";
import { randomToken } from "@/lib/util";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureFresh();
  const expectedClient = process.env.XJDAO_CLIENT_ID || "mock-client";
  const expectedSecret = process.env.XJDAO_CLIENT_SECRET || "mock-secret";
  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const grantType = String(form.get("grant_type") || "");
  const clientId = String(form.get("client_id") || "");
  const clientSecret = String(form.get("client_secret") || "");
  const code = String(form.get("code") || "");
  const redirectUri = String(form.get("redirect_uri") || "");
  const verifier = String(form.get("code_verifier") || "");

  if (grantType !== "authorization_code") return NextResponse.json({ error: "unsupported_grant_type" }, { status: 400 });
  if (clientId !== expectedClient || clientSecret !== expectedSecret) {
    return NextResponse.json({ error: "invalid_client" }, { status: 401 });
  }

  const db = readDb();
  const record = db.mock.codes.find((c) => c.code === code);
  if (!record || record.used || record.expiresAt < Date.now()) {
    return NextResponse.json({ error: "invalid_grant", error_description: "code invalid or used" }, { status: 400 });
  }
  if (record.clientId !== clientId || record.redirectUri !== redirectUri) {
    return NextResponse.json({ error: "invalid_grant", error_description: "client/redirect mismatch" }, { status: 400 });
  }
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  if (challenge !== record.challenge) {
    return NextResponse.json({ error: "invalid_grant", error_description: "pkce verification failed" }, { status: 400 });
  }

  const accessToken = randomToken(32);
  const expiresIn = 900;
  await mutate((d) => {
    const c = d.mock.codes.find((x) => x.code === code);
    if (c) c.used = true;
    d.mock.tokens.push({ token: accessToken, sub: record.sub, scopes: record.scopes, expiresAt: Date.now() + expiresIn * 1000 });
  });

  return NextResponse.json(
    {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: expiresIn,
      scope: record.scopes.join(" "),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
