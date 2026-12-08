import fs from "node:fs";
import path from "node:path";
import type { Db, MockUser, OrderEvent } from "@/lib/types";
import { SEED_ACTIVITIES } from "@/seed/content";
import { QUOTA_CONFIG } from "@/seed/quota";
import { SEARCH_ALIASES } from "@/seed/aliases";
import { LEGAL_DOCS } from "@/seed/legal";

const DATA_DIR = path.join(process.cwd(), "data");
// 演示线用 db.json；开发线(3001)用 DB_FILE=db.evo.json，互不干扰
const DB_PATH = path.join(DATA_DIR, process.env.DB_FILE || "db.json");

export const MOCK_SEED_USERS: MockUser[] = [
  { sub: "aaron", handle: "aaron.dali", name: "阿荣（大理）", riceBalance: 1000 },
  { sub: "lisi", handle: "lisi.eco", name: "李思（生态联盟）", riceBalance: 500 },
];

function initialDb(): Db {
  const now = Date.now();
  return {
    users: [],
    sessions: [],
    orders: [],
    paymentAttempts: [],
    activities: SEED_ACTIVITIES.map((a) => ({ ...a, publish: { status: "idle" as const } })),
    publishRecords: [],
    deliveries: [],
    certRequests: [],
    farmOverrides: [],
    afterSales: [],
    reviews: [],
    notifications: [],
    orderEvents: [],
    quotaRules: QUOTA_CONFIG.map((q) => ({
      id: "qr_" + q.farmId + "_" + q.cat3,
      farmId: q.farmId,
      cat3: q.cat3,
      limit: q.limit,
      period: "lifetime" as const,
      updatedAt: now,
    })),
    quotaUsages: [],
    commissionSettlements: [],
    certificationHistory: [],
    notificationPreferences: [],
    deliverySchedules: [],
    searchAliases: Object.entries(SEARCH_ALIASES).map(([alias, targets]) => ({
      id: "sa_" + alias,
      alias,
      targets,
      weight: 1,
      enabled: true,
      updatedAt: now,
    })),
    addresses: [],
    feedbackTickets: [],
    caseRecords: [],
    legalDocuments: Object.values(LEGAL_DOCS).map((doc) => ({
      ...doc,
      id: "ld_" + doc.slug,
      effectiveAt: new Date(doc.updatedAt + "T00:00:00+08:00").getTime(),
      status: "published" as const,
      createdAt: now,
    })),
    mock: {
      users: MOCK_SEED_USERS.map((u) => ({ ...u })),
      tokens: [],
      codes: [],
      intents: [],
      posts: [],
      wallets: MOCK_SEED_USERS.map((u) => ({ sub: u.sub, balance: u.riceBalance, updatedAt: now })),
    },
  };
}

function backfillNotifications(db: Db): void {
  const push = (input: {
    userId: string;
    sub: string;
    type: "payment" | "logistics" | "aftersales";
    title: string;
    body: string;
    orderId: string;
    createdAt?: number;
  }) => {
    db.notifications.push({
      id: "ntf_bf_" + Math.random().toString(16).slice(2),
      userId: input.userId,
      sub: input.sub,
      type: input.type,
      title: input.title,
      body: input.body,
      orderId: input.orderId,
      readAt: null,
      createdAt: input.createdAt ?? Date.now(),
      channel: "inbox",
    });
  };
  for (const order of db.orders) {
    const user = db.users.find((u) => u.id === order.userId);
    if (!user) continue;
    if (order.status === "paid") {
      push({
        userId: user.id,
        sub: user.sub,
        type: "payment",
        title: "支付成功",
        body: "订单 " + order.id + " 已支付，农场将按承诺时效发货。",
        orderId: order.id,
        createdAt: order.paidAt ?? order.createdAt,
      });
    } else if (order.status === "unpaid") {
      push({
        userId: user.id,
        sub: user.sub,
        type: "payment",
        title: "订单待支付",
        body: "订单 " + order.id + " 尚未支付，可在订单详情继续支付。",
        orderId: order.id,
        createdAt: order.createdAt,
      });
    }
    const f = order.fulfillment;
    if (f && (f.status === "shipped" || f.status === "delayed" || f.status === "delivered" || f.status === "refunding")) {
      push({
        userId: user.id,
        sub: user.sub,
        type: "logistics",
        title: f.status === "delayed" ? "延迟发货" : f.status === "delivered" ? "已签收" : f.status === "refunding" ? "退款处理中" : "已发货",
        body:
          "订单 " + order.id +
          (f.status === "delayed"
            ? " 延迟发货：" + (f.delayReason ?? "农场正在协调") + "。"
            : " 物流状态：" + (f.status === "delivered" ? "已签收" : f.status === "refunding" ? "退款处理中" : (f.carrier ?? "农场") + " 已发出，单号 " + (f.trackingNo ?? "-")) + "。"),
        orderId: order.id,
        createdAt: f.shippedAt ?? f.deliveredAt ?? order.paidAt ?? order.createdAt,
      });
    }
  }
  for (const record of db.afterSales) {
    const user = db.users.find((u) => u.sub === record.sub);
    if (!user) continue;
    push({
      userId: user.id,
      sub: user.sub,
      type: "aftersales",
      title: record.status === "approved" ? "售后已受理" : record.status === "rejected" ? "售后被驳回" : "售后处理中",
      body: "订单 " + record.orderId + " 的售后：" + (record.reply ?? record.reason),
      orderId: record.orderId,
      createdAt: record.reviewedAt ?? record.createdAt,
    });
  }
}

function rebuildQuotaUsages(orders: Db["orders"]): Db["quotaUsages"] {
  const map = new Map<string, Db["quotaUsages"][number]>();
  for (const order of orders) {
    if (order.status !== "paid") continue;
    for (const item of order.items) {
      if (item.kind === "share") continue;
      const key = item.farmId + "|" + item.cat3 + "|all";
      const found = map.get(key);
      if (found) {
        found.used += item.qty;
        found.updatedAt = Math.max(found.updatedAt, order.paidAt ?? order.createdAt);
      } else {
        map.set(key, {
          id: "qu_" + item.farmId + "_" + item.cat3 + "_all",
          farmId: item.farmId,
          cat3: item.cat3,
          periodKey: "all",
          used: item.qty,
          updatedAt: order.paidAt ?? order.createdAt,
        });
      }
    }
  }
  return Array.from(map.values());
}

function backfillOrderEvents(db: Db): void {
  const push = (orderId: string, type: OrderEvent["type"], at: number, actorSub?: string, meta?: OrderEvent["meta"]) => {
    db.orderEvents.push({ id: "oe_bf_" + Math.random().toString(16).slice(2), orderId, type, at, actorSub, meta });
  };
  for (const order of db.orders) {
    push(order.id, "created", order.createdAt);
    if (order.status === "paid") {
      push(order.id, "paid", order.paidAt ?? order.createdAt, undefined, order.transactionId ? { transactionId: order.transactionId } : undefined);
    } else if (order.status === "expired") {
      push(order.id, "payment_expired", order.paidAt ?? order.createdAt);
    }
    const f = order.fulfillment;
    if (f) {
      if (f.status === "delayed") push(order.id, "delayed", f.shippedAt ?? order.paidAt ?? order.createdAt, undefined, f.delayReason ? { reason: f.delayReason } : undefined);
      if (f.status === "shipped" || f.status === "delivered" || f.status === "refunding") {
        push(order.id, "shipped", f.shippedAt ?? order.paidAt ?? order.createdAt, undefined, f.trackingNo ? { carrier: f.carrier ?? "", trackingNo: f.trackingNo } : undefined);
      }
      if (f.status === "delivered") push(order.id, "delivered", f.deliveredAt ?? order.paidAt ?? order.createdAt);
      if (f.status === "refunding") push(order.id, "refunding", f.shippedAt ?? order.paidAt ?? order.createdAt);
    }
    for (const record of db.afterSales.filter((r) => r.orderId === order.id)) {
      push(order.id, "after_sales_submitted", record.createdAt, record.sub, { reason: record.reason });
      if (record.status !== "pending" && record.reviewedAt) {
        push(order.id, record.status === "approved" ? "after_sales_approved" : "after_sales_rejected", record.reviewedAt, record.reviewerSub, record.reply ? { reply: record.reply } : undefined);
      }
    }
    for (const review of db.reviews.filter((r) => r.orderId === order.id)) {
      push(order.id, "reviewed", review.createdAt, review.sub, { productId: review.productId, rating: review.rating });
    }
  }
}

function migrate(db: Db): boolean {
  let dirty = false;
  const dbAny = db as unknown as Record<string, unknown>;
  const hadNotifications = Array.isArray(dbAny["notifications"]);
  const hadOrderEvents = Array.isArray(dbAny["orderEvents"]);
  const hadQuotaRules = Array.isArray(dbAny["quotaRules"]);
  const hadCertHistory = Array.isArray(dbAny["certificationHistory"]);
  for (const key of ["users", "sessions", "orders", "paymentAttempts", "activities", "publishRecords", "deliveries", "certRequests", "farmOverrides", "afterSales", "reviews", "notifications", "orderEvents", "quotaRules", "quotaUsages", "commissionSettlements", "certificationHistory", "notificationPreferences", "deliverySchedules", "searchAliases", "legalDocuments", "addresses", "feedbackTickets", "caseRecords"]) {
    if (!Array.isArray(dbAny[key])) {
      dbAny[key] = [];
      dirty = true;
    }
  }
  if (!db.mock || typeof db.mock !== "object") {
    db.mock = { users: [], tokens: [], codes: [], intents: [], posts: [], wallets: [] };
    dirty = true;
  }
  const mockAny = db.mock as unknown as Record<string, unknown>;
  for (const key of ["users", "tokens", "codes", "intents", "posts", "wallets"]) {
    if (!Array.isArray(mockAny[key])) {
      mockAny[key] = [];
      dirty = true;
    }
  }
  for (const seed of SEED_ACTIVITIES) {
    const found = db.activities.find((a) => a.id === seed.id);
    if (!found) {
      db.activities.push({ ...seed, publish: { status: "idle" } });
      dirty = true;
    } else if (!found.publish) {
      found.publish = { status: "idle" };
      dirty = true;
    }
  }
  for (const seedUser of MOCK_SEED_USERS) {
    const found = db.mock.users.find((u) => u.sub === seedUser.sub);
    if (!found) {
      db.mock.users.push({ ...seedUser });
      dirty = true;
    } else if (typeof found.riceBalance !== "number") {
      found.riceBalance = seedUser.riceBalance;
      dirty = true;
    }
    if (!db.mock.wallets.find((wlt) => wlt.sub === seedUser.sub)) {
      db.mock.wallets.push({ sub: seedUser.sub, balance: found?.riceBalance ?? seedUser.riceBalance, updatedAt: Date.now() });
      dirty = true;
    }
  }
  for (const a of db.activities) {
    if (!a.publish) {
      a.publish = { status: "idle" };
      dirty = true;
    }
  }
  if (!hadNotifications) {
    backfillNotifications(db);
    dirty = true;
  }
  if (!hadOrderEvents) {
    backfillOrderEvents(db);
    dirty = true;
  }
  if (!hadQuotaRules) {
    for (const config of QUOTA_CONFIG) {
      if (!db.quotaRules.find((r) => r.farmId === config.farmId && r.cat3 === config.cat3)) {
        db.quotaRules.push({
          id: "qr_" + config.farmId + "_" + config.cat3,
          farmId: config.farmId,
          cat3: config.cat3,
          limit: config.limit,
          period: "lifetime",
          updatedAt: Date.now(),
        });
      }
    }
    db.quotaUsages = rebuildQuotaUsages(db.orders);
    dirty = true;
  }
  if (!hadCertHistory) {
    for (const request of db.certRequests) {
      db.certificationHistory.push({
        id: "ch_bf_sub_" + request.id,
        farmId: request.farmId,
        requestId: request.id,
        action: "submitted",
        at: request.submittedAt,
        actorSub: request.sub,
        snapshot: {
          kind: request.kind,
          certNo: request.certNo,
          issuer: request.issuer,
          validFrom: request.validFrom,
          validTo: request.validTo,
          fileName: request.fileName,
          fileSize: request.fileSize,
        },
      });
      if (request.status !== "pending" && request.reviewedAt) {
        db.certificationHistory.push({
          id: "ch_bf_rev_" + request.id,
          farmId: request.farmId,
          requestId: request.id,
          action: request.status === "approved" ? "approved" : "rejected",
          at: request.reviewedAt,
          actorSub: request.reviewerSub,
          note: request.rejectReason,
          snapshot: {
            kind: request.kind,
            certNo: request.certNo,
            issuer: request.issuer,
            validFrom: request.validFrom,
            validTo: request.validTo,
            fileName: request.fileName,
            fileSize: request.fileSize,
          },
        });
      }
    }
    dirty = true;
  }
  for (const doc of Object.values(LEGAL_DOCS)) {
    if (!db.legalDocuments.find((d) => d.slug === doc.slug)) {
      db.legalDocuments.push({
        ...doc,
        id: "ld_" + doc.slug,
        effectiveAt: new Date(doc.updatedAt + "T00:00:00+08:00").getTime(),
        status: "published",
        createdAt: Date.now(),
      });
      dirty = true;
    }
  }
  for (const [alias, targets] of Object.entries(SEARCH_ALIASES)) {
    if (!db.searchAliases.find((a) => a.alias === alias)) {
      db.searchAliases.push({ id: "sa_" + alias, alias, targets, weight: 1, enabled: true, updatedAt: Date.now() });
      dirty = true;
    }
  }
  for (const record of db.afterSales) {
    if (!Array.isArray(record.history)) {
      record.history = [
        {
          status: record.status,
          at: record.reviewedAt ?? record.createdAt,
          actorSub: record.reviewerSub,
          reply: record.reply,
        },
      ];
      dirty = true;
    }
  }
  return dirty;
}

export function ensureDataDir(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // 只读文件系统（Netlify 函数）下忽略，走 Blobs / 内存兜底
  }
}

// ---------- 存储后端：本地文件 / Netlify Blobs ----------
const USE_BLOBS =
  process.env.DB_BACKEND === "blobs" ||
  Boolean(process.env.NETLIFY_BLOBS_CONTEXT) ||
  Boolean(process.env.NETLIFY) ||
  Boolean(process.env.URL && /netlify\.app$/.test(process.env.URL.replace(/\/+$/, "").split("/").pop() || "")) ||
  Boolean(process.env.DEPLOY_PRIME_URL);
const BLOB_STORE_NAME = process.env.DB_BLOB_STORE || "eco-alliance-db";
const BLOB_KEY = process.env.DB_FILE || "db.json";
const BLOB_TIMEOUT = Number(process.env.DB_BLOB_TIMEOUT || 8000);

let blobCache: Db | null = null;
let blobChain: Promise<unknown> = Promise.resolve();
let blobBroken = false;
let blobCooldownUntil = 0;
let lastBlobError: string | null = null;
let lastLocalWrite = 0;

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(label + " timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

type BlobCtx = { siteID: string; token: string; edgeURL: string; uncachedEdgeURL: string };

function blobCtx(): BlobCtx {
  const rawCtx = process.env.NETLIFY_BLOBS_CONTEXT;
  if (!rawCtx) throw new Error("no NETLIFY_BLOBS_CONTEXT");
  const parsed = JSON.parse(Buffer.from(rawCtx, "base64").toString("utf8")) as Partial<BlobCtx>;
  if (!parsed.siteID || !parsed.token) throw new Error("bad blob context");
  return {
    siteID: parsed.siteID,
    token: parsed.token,
    edgeURL: parsed.edgeURL || "https://edge.netlifyblobs.com",
    uncachedEdgeURL: parsed.uncachedEdgeURL || parsed.edgeURL || "https://edge.netlifyblobs.com",
  };
}

function blobUrl(ctx: BlobCtx, uncached: boolean): string {
  const base = (uncached ? ctx.uncachedEdgeURL : ctx.edgeURL).replace(/\/+$/, "");
  return base + "/" + ctx.siteID + "/site:" + BLOB_STORE_NAME + "/" + encodeURIComponent(BLOB_KEY);
}

async function blobGetRaw(): Promise<Db | null> {
  const ctx = blobCtx();
  const res = await fetch(blobUrl(ctx, true), {
    headers: { authorization: "Bearer " + ctx.token },
    signal: AbortSignal.timeout(BLOB_TIMEOUT),
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("blob get http " + res.status);
  return (await res.json()) as Db;
}

async function blobPutRaw(db: Db): Promise<void> {
  const ctx = blobCtx();
  const payload = JSON.stringify(db);
  const put = async (url: string) => {
    const res = await fetch(url, {
      method: "PUT",
      headers: { authorization: "Bearer " + ctx.token, "content-type": "application/json" },
      body: payload,
      signal: AbortSignal.timeout(BLOB_TIMEOUT),
    });
    if (!res.ok) throw new Error("blob put http " + res.status);
  };
  await put(blobUrl(ctx, false));
  // 同步写一份到强一致边缘，避免紧接着的读取读到旧/空数据
  await put(blobUrl(ctx, true)).catch(() => undefined);
}

async function blobGetRawWithRetry(): Promise<Db | null> {
  const first = await blobGetRaw();
  if (first) return first;
  await new Promise((r) => setTimeout(r, 400));
  return await blobGetRaw();
}

async function writeBlob(db: Db): Promise<void> {
  await blobPutRaw(db);
}

/**
 * 请求入口必须先 await 它：把 Blobs 里的最新数据同步到实例缓存。
 * 云端 Blobs 不可用（超时/未配置）时自动降级为实例内存，保证页面不 500。
 */
export async function ensureFresh(): Promise<Db> {
  if (!USE_BLOBS) return readDb();
  try {
        const remote = (await blobGetRawWithRetry()) as Db | null;
    if (!remote && blobCache && blobCache.users.length > 0) return blobCache;
    if (!remote) {
      const fresh = initialDb();
      migrate(fresh);
      blobCache = fresh;
      await writeBlob(fresh).catch((err) => {
        lastBlobError = err instanceof Error ? err.message : String(err);
      });
      return fresh;
    }
    if (migrate(remote)) await writeBlob(remote).catch(() => undefined);
    blobCache = remote;
    return remote;
  } catch (err) {
    blobBroken = true;
    blobCooldownUntil = Date.now() + 20000;
    lastBlobError = err instanceof Error ? err.message : String(err);
    if (blobCache) return blobCache;
    const fallback = initialDb();
    migrate(fallback);
    blobCache = fallback;
    return fallback;
  }
}

export function writeDb(db: Db): void {
  if (USE_BLOBS) {
    blobCache = db;
    lastLocalWrite = Date.now();
    void writeBlob(db).catch(() => {
      blobBroken = true;
    });
    return;
  }
  ensureDataDir();
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

/** 同步读取数据库；不存在时创建并播种。 */
export function readDb(): Db {
  if (USE_BLOBS) {
    if (blobCache) return blobCache;
    const fallback = initialDb();
    migrate(fallback);
    blobCache = fallback;
    return fallback;
  }
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const db = initialDb();
    writeDb(db);
    return db;
  }
  let db: Db;
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, "utf8")) as Db;
  } catch {
    const backup = DB_PATH + ".broken-" + Date.now();
    try {
      fs.renameSync(DB_PATH, backup);
    } catch {
      /* ignore */
    }
    db = initialDb();
    writeDb(db);
    return db;
  }
  if (migrate(db)) writeDb(db);
  return db;
}

let queue: Promise<unknown> = Promise.resolve();

/** 串行化读改写，避免并发请求互相覆盖。 */
export function mutate<T>(fn: (db: Db) => T): Promise<T> {
  if (USE_BLOBS) {
    const run = blobChain.then(async () => {
      const db = await ensureFresh();
      const result = fn(db);
      blobCache = db;
      lastLocalWrite = Date.now();
      await writeBlob(db).catch(() => {
        blobBroken = true;
      });
      return result;
    });
    blobChain = run.then(
      () => undefined,
      () => undefined,
    );
    return run as Promise<T>;
  }
  const run = queue.then(() => {
    const db = readDb();
    const result = fn(db);
    writeDb(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run as Promise<T>;
}

export function dbPath(): string {
  return DB_PATH;
}

export function dbDebug() {
  return {
    useBlobs: USE_BLOBS,
    blobBroken,
    lastBlobError,
    cacheUsers: blobCache ? blobCache.users.length : null,
    lastLocalWrite,
    store: BLOB_STORE_NAME,
    key: BLOB_KEY,
    timeout: BLOB_TIMEOUT,
    netlify: process.env.NETLIFY ?? null,
    blobsContext: process.env.NETLIFY_BLOBS_CONTEXT ? "present" : "missing",
    siteId: process.env.SITE_ID ?? null,
  };
}
