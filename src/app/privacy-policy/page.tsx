import type { Metadata } from "next";
import { getLegalPage } from "@/infrastructure/repositories/legal-page-repository";
import { LegalPageView } from "@/presentation/components/marketing/legal-page-view";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How we collect, use, and protect your personal information.",
};

export default async function PrivacyPolicyPage() {
  const page = await getLegalPage("privacy-policy");
  return <LegalPageView page={page} />;
}
