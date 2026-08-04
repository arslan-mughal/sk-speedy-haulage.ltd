import type { Metadata } from "next";
import { getLegalPage } from "@/infrastructure/repositories/legal-page-repository";
import { LegalPageView } from "@/presentation/components/marketing/legal-page-view";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "How this site uses cookies and how to manage your preferences.",
};

export default async function CookiePolicyPage() {
  const page = await getLegalPage("cookie-policy");
  return <LegalPageView page={page} />;
}
