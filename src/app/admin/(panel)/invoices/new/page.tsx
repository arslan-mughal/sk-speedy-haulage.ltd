import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { InvoiceForm } from "@/presentation/components/admin/invoice-form";
import { CreateInvoiceFromJob } from "@/presentation/components/admin/create-invoice-from-job";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Invoice",
  robots: { index: false, follow: false },
};

const jobRepository = new PrismaJobSheetRepository();

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ fromJob?: string }>;
}) {
  const { fromJob } = await searchParams;

  if (fromJob) {
    const job = await jobRepository.findById(fromJob);
    if (!job) notFound();

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">New invoice</h1>
        </div>
        <CreateInvoiceFromJob job={job} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">New invoice</h1>
        <p className="mt-1 text-sm text-slate">Raise a standalone invoice not linked to a job.</p>
      </div>
      <InvoiceForm />
    </div>
  );
}
