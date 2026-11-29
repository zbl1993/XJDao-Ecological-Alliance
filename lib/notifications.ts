import { mutate, readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { Db, Notification, NotificationChannel, NotificationPreference, NotificationPreferenceType, NotificationType } from "@/lib/types";

/** 在已打开的 db 对象上追加一条通知（供 mutate 事务内调用）。 */
export function notificationEnabled(db: Db, userId: string, channel: NotificationChannel, type: NotificationType): boolean {
  const prefs = db.notificationPreferences.filter((p) => p.userId === userId && p.channel === channel);
  const specific = prefs.find((p) => p.type === type);
  if (specific) return specific.enabled;
  const all = prefs.find((p) => p.type === "all");
  if (all) return all.enabled;
  return true;
}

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
): Notification | null {
  const channel = input.channel ?? "inbox";
  if (!notificationEnabled(db, input.userId, channel, input.type)) return null;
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
    channel,
    meta: input.meta,
  };
  db.notifications.push(record);
  return record;
}

export function effectivePreferences(userId: string): NotificationPreference[] {
  return readDb()
    .notificationPreferences.filter((p) => p.userId === userId)
    .sort((a, b) => (a.channel + a.type).localeCompare(b.channel + b.type));
}

export async function setPreference(
  userId: string,
  channel: NotificationChannel,
  type: NotificationPreferenceType,
  enabled: boolean,
): Promise<NotificationPreference> {
  return mutate((db) => {
    const existing = db.notificationPreferences.find((p) => p.userId === userId && p.channel === channel && p.type === type);
    if (existing) {
      existing.enabled = enabled;
      existing.updatedAt = Date.now();
      return existing;
    }
    const record: NotificationPreference = {
      id: "np_" + userId + "_" + channel + "_" + type,
      userId,
      channel,
      type,
      enabled,
      updatedAt: Date.now(),
    };
    db.notificationPreferences.push(record);
    return record;
  });
}

/** 独立事务写入通知。 */
export async function pushNotification(
  input: Parameters<typeof appendNotification>[1],
): Promise<Notification | null> {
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
