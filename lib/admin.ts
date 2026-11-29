export const ADMIN_SUBS = (process.env.ADMIN_SUBS || "lisi").split(",").map((s) => s.trim()).filter(Boolean);

export function isAdminSub(sub: string | null | undefined): boolean {
  return Boolean(sub && ADMIN_SUBS.includes(sub));
}
