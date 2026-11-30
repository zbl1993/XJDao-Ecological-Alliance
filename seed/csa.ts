/** CSA 份额销售限额（演示种子）
 *  规则来源：规划 §6.2 ② / §7.3 —— 同类（cat3 = CSA份额）分别计数、分别限额，
 *  限额按农场投入规模决定，并设系统默认上限，防止个别农场无序扩张。
 *  sold 为演示基线认购数；真实已支付份额订单会在此之上累加（lib/csa.ts）。
 */
export type CsaQuotaSeed = { limit: number; sold: number };

/** 系统默认销售数量最大值（未单独配置的份额农场） */
export const CSA_DEFAULT_LIMIT = 24;

export const CSA_QUOTA_CONFIG: Record<string, CsaQuotaSeed> = {
  // 演示：该农场份额已售满 → 卡片标记「已达联盟约定销售量」并自动后移
  farm36: { limit: 12, sold: 12 },
  farm1: { limit: 24, sold: 18 },
  farm2: { limit: 18, sold: 6 },
  farm3: { limit: 12, sold: 9 },
};

/** 受限提示（规划 §6.2 ②、§7.4 文案） */
export const CSA_LIMITED_MESSAGE = "该份额农场已达联盟约定销售量，请选择其他商品购买。";
