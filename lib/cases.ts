import { mutate, readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { CaseRecord, CaseStatus, CaseTrigger, CaseTargetType } from "@/lib/types";

export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  triggered: "已触发",
  notified: "已通知",
  appealing: "申诉中",
  effective: "已生效",
  archived: "已归档",
  dismissed: "已撤销",
};

export const CASE_TRIGGER_LABEL: Record<CaseTrigger, string> = {
  rule: "规则命中",
  report: "人工举报",
  manual: "人工发起",
};

export function listCases(farmId?: string): CaseRecord[] {
  return readDb()
    .caseRecords.filter((c) => (farmId ? c.farmId === farmId : true))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function listPublicCases(farmId?: string): CaseRecord[] {
  return listCases(farmId).filter((c) => c.status === "effective" || c.status === "archived");
}

export function effectiveCaseCount(): number {
  return readDb().caseRecords.filter((c) => c.status === "effective").length;
}

export async function createCase(input: {
  targetType: CaseTargetType;
  targetId: string;
  farmId?: string;
  trigger: CaseTrigger;
  reason: string;
  actorSub?: string;
}): Promise<CaseRecord> {
  return mutate((db) => {
    const now = Date.now();
    const record: CaseRecord = {
      id: newId("case_"),
      targetType: input.targetType,
      targetId: input.targetId,
      farmId: input.farmId,
      trigger: input.trigger,
      reason: input.reason.slice(0, 500),
      status: "triggered",
      createdAt: now,
      updatedAt: now,
      timeline: [{ status: "triggered", at: now, actorSub: input.actorSub, note: input.reason.slice(0, 500) }],
      appealDeadline: now + 3 * 24 * 60 * 60 * 1000,
    };
    db.caseRecords.push(record);
    return record;
  });
}

export async function advanceCase(
  id: string,
  input: { status: CaseStatus; note?: string; actorSub?: string },
): Promise<CaseRecord | null> {
  return mutate((db) => {
    const record = db.caseRecords.find((c) => c.id === id);
    if (!record) return null;
    const now = Date.now();
    record.status = input.status;
    record.updatedAt = now;
    if (input.status === "effective") record.effectiveAt = now;
    if (input.status === "archived") record.archivedAt = now;
    record.timeline.push({ status: input.status, at: now, actorSub: input.actorSub, note: input.note?.slice(0, 500) });
    return record;
  });
}
