import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { JobSheetForm } from "@/presentation/components/admin/job-sheet-form";
import { ConvertQuoteToJob } from "@/presentation/components/admin/convert-quote-to-job";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Job Sheet",
  robots: { index: false, follow: false },
};

const quoteRepository = new PrismaQuoteRepository();

export default async function NewJobSheetPage({
  searchParams,
}: {
  searchParams: Promise<{ fromQuote?: string }>;
}) {
  const { fromQuote } = await searchParams;

  if (fromQuote) {
    const quote = await quoteRepository.findById(fromQuote);
    if (!quote) notFound();

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Convert lead to job sheet</h1>
        </div>
        <ConvertQuoteToJob quote={quote} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">New job sheet</h1>
        <p className="mt-1 text-sm text-slate">Create a job sheet for a move booked outside the online quote flow.</p>
      </div>
      <JobSheetForm />
    </div>
  );
}
