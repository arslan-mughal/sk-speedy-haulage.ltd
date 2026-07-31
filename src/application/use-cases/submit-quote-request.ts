import { calculateQuote } from "@/domain/pricing/pricing-engine";
import type { PricingRates } from "@/domain/pricing/pricing-rates";
import type { QuoteRequestInput, QuoteRequestRecord } from "@/domain/entities/quote-request";
import type { QuoteRepository } from "@/application/ports/quote-repository";

function generateReference(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `WPT-${random}`;
}

export async function submitQuoteRequest(
  repository: QuoteRepository,
  input: QuoteRequestInput,
  rates: PricingRates
): Promise<QuoteRequestRecord> {
  const estimate = calculateQuote(input, rates);
  const reference = generateReference();

  return repository.save({ input, estimate, reference });
}
