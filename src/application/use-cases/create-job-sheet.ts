import type { JobSheetInput, JobSheetRecord } from "@/domain/entities/job-sheet";
import type { JobSheetRepository } from "@/application/ports/job-sheet-repository";

/**
 * Creates a job sheet from scratch (not linked to a quote) — e.g. a move
 * booked over the phone. Job number generation with retry-on-collision
 * lives in the repository, mirroring submitQuoteRequest's reference
 * generation.
 */
export async function createJobSheet(
  repository: JobSheetRepository,
  input: JobSheetInput
): Promise<JobSheetRecord> {
  return repository.create(input);
}
