import { readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { Db, OrderEvent, OrderEventType } from "@/lib/types";

/** 在已打开的 db 对象上追加一条订单事件（供 mutate 事务内调用）。 */
export function appendOrderEvent(
  db: Db,
  input: {
    orderId: string;
    type: OrderEventType;
    at?: number;
    actorSub?: string;
    meta?: OrderEvent["meta"];
  },
): OrderEvent {
  const record: OrderEvent = {
    id: newId("oe_"),
    orderId: input.orderId,
    type: input.type,
    at: input.at ?? Date.now(),
    actorSub: input.actorSub,
    meta: input.meta,
  };
  db.orderEvents.push(record);
  return record;
}

export function listOrderEvents(orderId: string): OrderEvent[] {
  return readDb()
    .orderEvents.filter((e) => e.orderId === orderId)
    .sort((a, b) => a.at - b.at);
}

export const ORDER_EVENT_LABEL: Record<OrderEventType, string> = {
  created: "提交订单",
  paid: "完成支付",
  payment_failed: "支付核验失败",
  payment_expired: "支付已过期",
  shipped: "农场发货",
  delayed: "延迟发货",
  delivered: "确认收货",
  refunding: "退款处理中",
  after_sales_submitted: "提交售后",
  after_sales_approved: "售后已受理",
  after_sales_rejected: "售后被驳回",
  reviewed: "提交评价",
};
