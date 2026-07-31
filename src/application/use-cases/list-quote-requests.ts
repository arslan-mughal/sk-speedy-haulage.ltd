import type {
  QuoteRepository,
  ListQuotesArgs,
  ListQuotesResult,
} from "@/application/ports/quote-repository";

export async function listQuoteRequests(
  repository: QuoteRepository,
  args: ListQuotesArgs
): Promise<ListQuotesResult> {
  return repository.list(args);
}
