import type { Metadata } from "next";
import { legalPageRepository } from "@/infrastructure/repositories/legal-page-repository";
import { LegalPagesForm } from "@/presentation/components/admin/legal-pages-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Legal Pages",
  robots: { index: false, follow: false },
};

export default async function AdminLegalPagesPage() {
  const pages = await legalPageRepository.getAll();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Legal pages</h1>
        <p className="mt-1 text-sm text-slate">
          Edit the content shown at Privacy Policy, Terms &amp; Conditions, and Cookie Policy —
          linked from the site footer and the cookie banner. Changes go live immediately.
        </p>
      </div>

      <LegalPagesForm initialPages={pages} />
    </div>
  );
}
