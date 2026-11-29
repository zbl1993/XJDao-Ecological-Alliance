export type QuotaConfig = { farmId: string; cat3: string; limit: number };

export const DEFAULT_QUOTA_LIMIT = 999;

/** 演示用低额度配置：买 2 件即触发「已达联盟约定销售量」；其余默认 999 */
export const QUOTA_CONFIG: QuotaConfig[] = [
  { farmId: "farm2", cat3: "茄子", limit: 2 },
  { farmId: "farm3", cat3: "秋葵", limit: 2 },
  { farmId: "farm4", cat3: "香菇", limit: 10 },
];

export const LIMITED_MESSAGE = "该份额农场已达联盟约定销售量，请选择其他商品购买。";

export function quotaLimitFor(farmId: string, cat3: string): number {
  return QUOTA_CONFIG.find((q) => q.farmId === farmId && q.cat3 === cat3)?.limit ?? DEFAULT_QUOTA_LIMIT;
}
