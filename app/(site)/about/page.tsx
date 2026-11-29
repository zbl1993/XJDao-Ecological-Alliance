import LegalDocView from "@/components/LegalDoc";
import { getLegalDoc } from "@/lib/legal-content";

export const dynamic = "force-static";

export default function AboutPage() {
  const doc = getLegalDoc("about");
  if (!doc) return null;
  return <LegalDocView doc={doc} />;
}
