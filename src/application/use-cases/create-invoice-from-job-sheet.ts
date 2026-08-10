import type { InvoiceInput, InvoiceLineItemInput, InvoiceRecord } from "@/domain/entities/invoice";
import type { InvoiceRepository } from "@/application/ports/invoice-repository";
import type { JobSheetRepository } from "@/application/ports/job-sheet-repository";

export class JobSheetNotFoundError extends Error {
  constructor() {
    super("Job sheet not found");
  }
}

export class InvoiceAlreadyExistsForJobError extends Error {
  constructor() {
    super("An invoice already exists for this job sheet");
  }
}

/**
 * Raises an invoice against a job sheet, seeding line items from the job's
 * logged additional charges (JobCharge) — the base removal fee itself is
 * always manually entered by the office (this business does lead-capture
 * only, no automated pricing — see quote-request.ts), so at least one
 * line item must be supplied by the caller.
 */
export async function createInvoiceFromJobSheet(
  invoiceRepository: InvoiceRepository,
  jobRepository: JobSheetRepository,
  jobSheetId: string,
  lineItems: InvoiceLineItemInput[],
  extra: Partial<InvoiceInput> = {}
): Promise<InvoiceRecord> {
  const job = await jobRepository.findById(jobSheetId);
  if (!job) throw new JobSheetNotFoundError();

  try {
    return await invoiceRepository.createFromJobSheet(jobSheetId, lineItems, extra);
  } catch (error) {
    const isUniqueViolation =
      error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002";
    if (isUniqueViolation) throw new InvoiceAlreadyExistsForJobError();
    throw error;
  }
}
