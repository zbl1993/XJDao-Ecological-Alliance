import { notFound } from "next/navigation";
import { ensureFresh } from "@/lib/db";
import type { Metadata } from "next";
import LegalDocView from "@/components/LegalDoc";
import { getLegalDoc } from "@/lib/legal-content";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return ["terms", "privacy", "trade", "rules"].map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params;
  const data = getLegalDoc(doc);
  return { title: data?.title ?? "规则与协议", description: data?.intro?.slice(0, 80) };
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  await ensureFresh();
  const { doc } = await params;
  const data = getLegalDoc(doc);
  if (!data) notFound();
  return <LegalDocView doc={data} />;
}
