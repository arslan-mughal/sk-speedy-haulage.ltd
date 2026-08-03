import type { QuoteRequestInput, QuoteRequestRecord } from "@/domain/entities/quote-request";
import type { QuoteRepository } from "@/application/ports/quote-repository";

function generateReference(prefix?: string): string {
  const cleanPrefix = (prefix?.trim() || "REF").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const digits = Math.floor(100000 + Math.random() * 900000); // always 6 digits
  return `${cleanPrefix}-${digits}`;
}

/**
 * Pure lead-capture — no pricing calculation. The business reviews each
 * submission and follows up with the customer manually to discuss price,
 * crew, and vehicle.
 */
export async function submitQuoteRequest(
  repository: QuoteRepository,
  input: QuoteRequestInput,
  referencePrefix?: string
): Promise<QuoteRequestRecord> {
  const MAX_ATTEMPTS = 5;
  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const reference = generateReference(referencePrefix);
    try {
      return await repository.save({ input, reference });
    } catch (error) {
      // A 6-digit suffix has a small but non-zero chance of colliding with
      // an existing reference — retry with a freshly generated one rather
      // than failing the whole submission.
      const isUniqueViolation =
        error instanceof Error &&
        "code" in error &&
        (error as { code?: string }).code === "P2002";
      if (!isUniqueViolation) throw error;
      lastError = error;
    }
  }

  throw lastError;
}
