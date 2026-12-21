import { LegalPage } from "@/components/sections/legal-page";
import { getContent } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata({ path: "/privacy", title: "Privacy Policy" });
}

export default async function PrivacyPage() {
  return <LegalPage content={await getContent("legal.privacy")} />;
}
