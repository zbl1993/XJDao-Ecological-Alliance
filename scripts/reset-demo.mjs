#!/usr/bin/env node
/**
 * 重置演示数据：删除 data/db.json（或 db.evo.json）与上传的资质文件。
 * 用法：node scripts/reset-demo.mjs            # 演示线 db.json
 *       node scripts/reset-demo.mjs db.evo.json # 开发线
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = process.argv[2] || "db.json";
const dbPath = path.join(ROOT, "data", file);
const uploads = path.join(ROOT, "data", "uploads");

if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log("removed " + path.relative(ROOT, dbPath));
} else {
  console.log("no db file: " + path.relative(ROOT, dbPath));
}
if (fs.existsSync(uploads)) {
  fs.rmSync(uploads, { recursive: true, force: true });
  console.log("removed data/uploads");
}
console.log("重置完成：刷新页面后按种子数据重建（mock 钱包 1000 / 500 稻米）");
