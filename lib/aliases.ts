import { readDb } from "@/lib/db";
import type { SearchAlias } from "@/lib/types";

/** 从 DB 读取启用的别名，扩展查询词；未命中则只返回原词 */
export function expandQuery(query: string): string[] {
  const base = query.trim();
  if (!base) return [];
  const row = readDb().searchAliases.find((a) => a.alias === base && a.enabled);
  return Array.from(new Set([base, ...(row?.targets ?? [])]));
}

export function listSearchAliases(): SearchAlias[] {
  return [...readDb().searchAliases].sort((a, b) => a.alias.localeCompare(b.alias, "zh-CN"));
}

export async function upsertSearchAlias(input: { alias: string; targets?: string[]; enabled?: boolean; weight?: number }): Promise<SearchAlias> {
  const { mutate } = await import("@/lib/db");
  return mutate((db) => {
    const alias = input.alias.trim();
    const existing = db.searchAliases.find((a) => a.alias === alias);
    if (existing) {
      if (Array.isArray(input.targets)) existing.targets = input.targets.map((t) => t.trim()).filter(Boolean);
      if (typeof input.enabled === "boolean") existing.enabled = input.enabled;
      if (typeof input.weight === "number") existing.weight = input.weight;
      existing.updatedAt = Date.now();
      return existing;
    }
    const record: SearchAlias = {
      id: "sa_" + alias,
      alias,
      targets: (input.targets ?? []).map((t) => t.trim()).filter(Boolean),
      weight: input.weight ?? 1,
      enabled: input.enabled ?? true,
      updatedAt: Date.now(),
    };
    db.searchAliases.push(record);
    return record;
  });
}
