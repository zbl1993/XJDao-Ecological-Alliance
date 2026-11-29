import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import type { Session, User } from "@/lib/types";

export const SID_COOKIE = "sid";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const PENDING_TTL_MS = 5 * 60 * 1000;

export async function currentSession(): Promise<Session | null> {
  const store = await cookies();
  const sid = store.get(SID_COOKIE)?.value;
  if (!sid) return null;
  const db = readDb();
  const session = db.sessions.find((s) => s.id === sid);
  if (!session) return null;
  if (session.expiresAt < Date.now()) return null;
  return session;
}

export function userOf(db: ReturnType<typeof readDb>, session: Session | null): User | null {
  if (!session?.userId) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}

export async function currentUser(): Promise<{ session: Session; user: User } | null> {
  const session = await currentSession();
  if (!session?.userId) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) return null;
  return { session, user };
}

export function setSessionCookie(res: NextResponse, sid: string): void {
  res.cookies.set({
    name: SID_COOKIE,
    value: sid,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set({ name: SID_COOKIE, value: "", httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export function newSessionFields(): Pick<Session, "accessToken" | "scopes" | "tokenExpiresAt" | "pendingState" | "pendingVerifier" | "pendingNext" | "pendingScopes" | "expiresAt"> {
  return {
    accessToken: null,
    scopes: [],
    tokenExpiresAt: null,
    pendingState: null,
    pendingVerifier: null,
    pendingNext: null,
    pendingScopes: null,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
}

export function safeNextPath(next: string | null | undefined): string {
  if (!next) return "/me";
  if (!next.startsWith("/") || next.startsWith("//")) return "/me";
  if (next.startsWith("/api/")) return "/me";
  return next;
}
