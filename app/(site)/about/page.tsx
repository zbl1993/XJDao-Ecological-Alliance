import LegalDocView from "@/components/LegalDoc";
import { ensureFresh } from "@/lib/db";
import { getLegalDoc } from "@/lib/legal-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "关于联盟",
  description: "生态联盟的定位、原则与参与方式。",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  await ensureFresh();
  const doc = getLegalDoc("about");
  if (!doc) return null;
  return <LegalDocView doc={doc} />;
}
