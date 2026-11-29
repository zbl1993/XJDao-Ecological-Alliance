import { mutate, readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { FeedbackStatus, FeedbackTicket, FeedbackType } from "@/lib/types";

export const FEEDBACK_TYPE_LABEL: Record<FeedbackType, string> = {
  product: "商品问题",
  logistics: "物流问题",
  aftersales: "售后问题",
  feature: "功能建议",
  other: "其他",
};

export const FEEDBACK_STATUS_LABEL: Record<FeedbackStatus, string> = {
  pending: "待处理",
  in_progress: "处理中",
  resolved: "已回复",
  closed: "已关闭",
};

export function listMyTickets(userId: string): FeedbackTicket[] {
  return readDb()
    .feedbackTickets.filter((t) => t.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function listAllTickets(): FeedbackTicket[] {
  return [...readDb().feedbackTickets].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createTicket(input: {
  userId: string | null;
  sub: string | null;
  type: FeedbackType;
  content: string;
  orderId?: string;
  contact?: string;
}): Promise<FeedbackTicket> {
  return mutate((db) => {
    const now = Date.now();
    const ticket: FeedbackTicket = {
      id: newId("fb_"),
      userId: input.userId,
      sub: input.sub,
      type: input.type,
      content: input.content.slice(0, 1000),
      orderId: input.orderId,
      contact: input.contact,
      status: "pending",
      createdAt: now,
      updatedAt: now,
      replies: [],
    };
    db.feedbackTickets.push(ticket);
    return ticket;
  });
}

export async function updateTicket(
  id: string,
  input: { status: FeedbackStatus; reply?: string; actorSub?: string },
): Promise<FeedbackTicket | null> {
  return mutate((db) => {
    const ticket = db.feedbackTickets.find((t) => t.id === id);
    if (!ticket) return null;
    ticket.status = input.status;
    ticket.updatedAt = Date.now();
    if (input.status === "resolved" || input.status === "closed") ticket.handledAt = ticket.updatedAt;
    if (input.reply && input.reply.trim()) {
      ticket.replies.push({ at: Date.now(), actorSub: input.actorSub, content: input.reply.trim().slice(0, 500) });
    }
    return ticket;
  });
}
