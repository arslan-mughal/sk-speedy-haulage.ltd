import type {
  QuoteRequestInput,
  QuoteEstimate,
  QuoteRequestRecord,
  QuoteStatus,
} from "@/domain/entities/quote-request";

export interface SaveQuoteRequestArgs {
  input: QuoteRequestInput;
  estimate: QuoteEstimate;
  reference: string;
}

export interface ListQuotesArgs {
  status?: QuoteStatus;
  page: number;
  pageSize: number;
}

export interface ListQuotesResult {
  records: QuoteRequestRecord[];
  total: number;
}

/**
 * Port the application layer depends on. src/infrastructure/repositories
 * provides the Prisma-backed implementation; swapping persistence engines
 * later only means writing a new adapter against this interface.
 */
export interface QuoteRepository {
  save(args: SaveQuoteRequestArgs): Promise<QuoteRequestRecord>;
  list(args: ListQuotesArgs): Promise<ListQuotesResult>;
  updateStatus(id: string, status: QuoteStatus): Promise<QuoteRequestRecord>;
  countByStatus(): Promise<Record<QuoteStatus, number>>;
}
