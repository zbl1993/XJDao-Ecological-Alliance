import { readDb } from "@/lib/db";
import { LEGAL_DOCS, AGREEMENT_VERSION } from "@/seed/legal";
import type { LegalDoc } from "@/lib/types";

export type { LegalDoc, LegalSection } from "@/lib/types";
export { LEGAL_DOCS, AGREEMENT_VERSION };

/** 读取已发布版本文档；DB 无记录时回退到 seed 常量（保证首次迁移前可用） */
export function getLegalDoc(slug: string): LegalDoc | undefined {
  const row = readDb().legalDocuments.find((doc) => doc.slug === slug && doc.status === "published");
  if (row) {
    return {
      slug: row.slug,
      title: row.title,
      updatedAt: row.updatedAt,
      version: row.version,
      intro: row.intro,
      sections: row.sections,
    };
  }
  return LEGAL_DOCS[slug];
}

export function listLegalDocuments() {
  return [...readDb().legalDocuments].sort((a, b) => a.slug.localeCompare(b.slug));
}
