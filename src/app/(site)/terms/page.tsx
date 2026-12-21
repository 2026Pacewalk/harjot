import { LegalPage } from "@/components/sections/legal-page";
import { getContent } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata({ path: "/terms", title: "Terms & Conditions" });
}

export default async function TermsPage() {
  return <LegalPage content={await getContent("legal.terms")} />;
}
