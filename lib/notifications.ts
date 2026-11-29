import { mutate, readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { Db, Notification, NotificationType } from "@/lib/types";

/** 在已打开的 db 对象上追加一条通知（供 mutate 事务内调用）。 */
export function appendNotification(
  db: Db,
  input: {
    userId: string;
    sub: string;
    type: NotificationType;
    title: string;
    body: string;
    orderId?: string;
    createdAt?: number;
    channel?: Notification["channel"];
    meta?: Notification["meta"];
  },
): Notification {
  const record: Notification = {
    id: newId("ntf_"),
    userId: input.userId,
    sub: input.sub,
    type: input.type,
    title: input.title,
    body: input.body.slice(0, 300),
    orderId: input.orderId,
    readAt: null,
    createdAt: input.createdAt ?? Date.now(),
    channel: input.channel ?? "inbox",
    meta: input.meta,
  };
  db.notifications.push(record);
  return record;
}

/** 独立事务写入通知。 */
export async function pushNotification(
  input: Parameters<typeof appendNotification>[1],
): Promise<Notification> {
  return mutate((db) => appendNotification(db, input));
}

export function listNotifications(userId: string, type?: NotificationType): Notification[] {
  const db = readDb();
  return db.notifications
    .filter((n) => n.userId === userId && (!type || n.type === type))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function unreadCount(userId: string): number {
  return readDb().notifications.filter((n) => n.userId === userId && !n.readAt).length;
}

export async function markAllRead(userId: string): Promise<number> {
  return mutate((db) => {
    let changed = 0;
    for (const n of db.notifications) {
      if (n.userId === userId && !n.readAt) {
        n.readAt = Date.now();
        changed += 1;
      }
    }
    return changed;
  });
}
