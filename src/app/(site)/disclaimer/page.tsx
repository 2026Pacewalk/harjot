import { LegalPage } from "@/components/sections/legal-page";
import { getContent } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata({ path: "/disclaimer", title: "Collaboration Disclaimer" });
}

export default async function DisclaimerPage() {
  return <LegalPage content={await getContent("legal.disclaimer")} />;
}
