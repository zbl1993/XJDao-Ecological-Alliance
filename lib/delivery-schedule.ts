import { shareDeliveryPeriods } from "@/lib/catalog";
import { readDb } from "@/lib/db";
import type { Db, DeliverySchedule, Order } from "@/lib/types";

/**
 * 份额订单支付成功后生成逐期配送计划。
 * 以份额的 deliveryDays + periodLabel 为模板（与份额详情页配送日历同源）。
 */
export function recordDeliverySchedules(db: Db, order: Order, paidAt: number): DeliverySchedule[] {
  const created: DeliverySchedule[] = [];
  for (const item of order.items) {
    if (item.kind !== "share") continue;
    const periods = shareDeliveryPeriods(item.productId, new Date(paidAt));
    for (const period of periods) {
      const exists = db.deliverySchedules.some(
        (s) => s.orderId === order.id && s.shareId === item.productId && s.periodIndex === period.index,
      );
      if (exists) continue;
      const plannedAt = new Date(period.date + "T10:00:00+08:00").getTime();
      const record: DeliverySchedule = {
        id: "ds_" + order.id + "_" + item.productId + "_" + period.index,
        userId: order.userId,
        orderId: order.id,
        shareId: item.productId,
        farmId: item.farmId,
        periodIndex: period.index,
        plannedDate: period.date,
        plannedAt,
        status: "planned",
        createdAt: paidAt,
      };
      db.deliverySchedules.push(record);
      created.push(record);
    }
  }
  return created;
}

export function listDeliverySchedules(orderId: string): DeliverySchedule[] {
  return readDb()
    .deliverySchedules.filter((s) => s.orderId === orderId)
    .sort((a, b) => a.periodIndex - b.periodIndex);
}

export function scheduleSummary(schedules: DeliverySchedule[]): { total: number; delivered: number; next?: DeliverySchedule } {
  const delivered = schedules.filter((s) => s.status === "delivered").length;
  const next = schedules.find((s) => s.status === "planned");
  return { total: schedules.length, delivered, next };
}
