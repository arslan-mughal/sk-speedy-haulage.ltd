import type { Metadata } from "next";
import { getLegalPage } from "@/infrastructure/repositories/legal-page-repository";
import { LegalPageView } from "@/presentation/components/marketing/legal-page-view";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that govern use of this website and our services.",
};

export default async function TermsConditionsPage() {
  const page = await getLegalPage("terms-conditions");
  return <LegalPageView page={page} />;
}
