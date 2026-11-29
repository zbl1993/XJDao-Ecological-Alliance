import { notFound } from "next/navigation";
import LegalDocView from "@/components/LegalDoc";
import { getLegalDoc } from "@/lib/legal-content";

export const dynamic = "force-static";

export function generateStaticParams() {
  return ["terms", "privacy", "trade", "rules"].map((doc) => ({ doc }));
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const data = getLegalDoc(doc);
  if (!data) notFound();
  return <LegalDocView doc={data} />;
}
