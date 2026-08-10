import type { JobSheetInput, JobSheetRecord } from "@/domain/entities/job-sheet";
import type { JobSheetRepository } from "@/application/ports/job-sheet-repository";
import type { QuoteRepository } from "@/application/ports/quote-repository";

export class QuoteNotFoundError extends Error {
  constructor() {
    super("Quote request not found");
  }
}

export class JobAlreadyExistsForQuoteError extends Error {
  constructor() {
    super("A job sheet already exists for this quote");
  }
}

/**
 * Converts a BOOKED quote into an operational job sheet, copying customer,
 * property and location details across as a snapshot (same reasoning as
 * QuoteRequest's own crewSize/officeSize snapshot fields — the job sheet
 * should stay stable even if the quote record is edited later).
 */
export async function createJobFromQuote(
  jobRepository: JobSheetRepository,
  quoteRepository: QuoteRepository,
  quoteRequestId: string,
  extra: Partial<JobSheetInput> = {}
): Promise<JobSheetRecord> {
  const quote = await quoteRepository.findById(quoteRequestId);
  if (!quote) throw new QuoteNotFoundError();

  try {
    return await jobRepository.createFromQuote(quoteRequestId, extra);
  } catch (error) {
    const isUniqueViolation =
      error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002";
    if (isUniqueViolation) throw new JobAlreadyExistsForQuoteError();
    throw error;
  }
}
