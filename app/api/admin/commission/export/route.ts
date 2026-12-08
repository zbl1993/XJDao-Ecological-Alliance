import { NextRequest } from "next/server";
import { commissionCsv, currentMonthKey, exportSettlement } from "@/lib/commission";
import { readDb, ensureFresh } from "@/lib/db";
import { isAdminSub } from "@/lib/admin";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureFresh();
  const session = await currentSession();
  if (!session?.userId) return new Response("unauthorized", { status: 401 });
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdminSub(user.sub)) return new Response("forbidden", { status: 403 });
  const month = req.nextUrl.searchParams.get("month") || currentMonthKey();
  const settlement = await exportSettlement(month);
  const csv = commissionCsv(settlement.rows);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=\"commission-" + month + ".csv\"",
      "cache-control": "no-store",
    },
  });
}
