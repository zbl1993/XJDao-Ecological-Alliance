import fs from "node:fs";
import path from "node:path";
import type { Db, MockUser } from "@/lib/types";
import { SEED_ACTIVITIES } from "@/seed/content";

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

function migrate(db: Db): boolean {
  let dirty = false;
  const dbAny = db as unknown as Record<string, unknown>;
  for (const key of ["users", "sessions", "orders", "paymentAttempts", "activities", "publishRecords", "deliveries", "certRequests", "farmOverrides", "afterSales", "reviews"]) {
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
  return dirty;
}

export function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function writeDb(db: Db): void {
  ensureDataDir();
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

/** 同步读取数据库；不存在时创建并播种。 */
export function readDb(): Db {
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
