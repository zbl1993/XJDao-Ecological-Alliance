import { readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { CertificationHistoryAction, CertificationHistoryEntry, CertificationSnapshot, Db } from "@/lib/types";

export function appendCertificationHistory(
  db: Db,
  input: {
    farmId: string;
    action: CertificationHistoryAction;
    at?: number;
    actorSub?: string;
    requestId?: string;
    snapshot?: CertificationSnapshot;
    note?: string;
    meta?: CertificationHistoryEntry["meta"];
  },
): CertificationHistoryEntry {
  const entry: CertificationHistoryEntry = {
    id: newId("ch_"),
    farmId: input.farmId,
    action: input.action,
    at: input.at ?? Date.now(),
    actorSub: input.actorSub,
    requestId: input.requestId,
    snapshot: input.snapshot,
    note: input.note,
    meta: input.meta,
  };
  db.certificationHistory.push(entry);
  return entry;
}

export function listCertificationHistory(farmId?: string): CertificationHistoryEntry[] {
  return readDb()
    .certificationHistory.filter((e) => (farmId ? e.farmId === farmId : true))
    .sort((a, b) => b.at - a.at);
}

export const CERT_ACTION_LABEL: Record<CertificationHistoryAction, string> = {
  submitted: "提交认证",
  approved: "审核通过",
  rejected: "审核驳回",
  expired: "认证到期",
  market_switched: "切换市场",
};
