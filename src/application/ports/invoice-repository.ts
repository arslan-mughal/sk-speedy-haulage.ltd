import type {
  InvoiceInput,
  InvoiceRecord,
  InvoiceStatus,
  InvoicePaymentMethod,
  InvoiceLineItemInput,
} from "@/domain/entities/invoice";

export interface ListInvoicesArgs {
  status?: InvoiceStatus;
  page: number;
  pageSize: number;
}

export interface ListInvoicesResult {
  records: InvoiceRecord[];
  total: number;
  /** Sum of every non-cancelled invoice's outstanding balance, in pence — for the list header. */
  totalOutstandingPence: number;
}

export interface InvoiceRepository {
  create(input: InvoiceInput): Promise<InvoiceRecord>;
  createFromJobSheet(
    jobSheetId: string,
    lineItems: InvoiceLineItemInput[],
    extra: Partial<InvoiceInput>
  ): Promise<InvoiceRecord>;

  findById(id: string): Promise<InvoiceRecord | null>;
  list(args: ListInvoicesArgs): Promise<ListInvoicesResult>;
  /** Count of SENT/PARTIALLY_PAID invoices past their due date — see isOverdue in domain/entities/invoice.ts. */
  countOverdue(): Promise<number>;

  update(id: string, input: Partial<InvoiceInput>): Promise<InvoiceRecord>;
  updateStatus(id: string, status: InvoiceStatus): Promise<InvoiceRecord>;
  markSent(id: string): Promise<InvoiceRecord>;

  addLineItem(id: string, item: InvoiceLineItemInput): Promise<InvoiceRecord>;
  updateLineItem(id: string, lineItemId: string, item: InvoiceLineItemInput): Promise<InvoiceRecord>;
  deleteLineItem(id: string, lineItemId: string): Promise<InvoiceRecord>;

  addPayment(
    id: string,
    amountPence: number,
    method: InvoicePaymentMethod,
    paidAt?: string,
    note?: string
  ): Promise<InvoiceRecord>;
  deletePayment(id: string, paymentId: string): Promise<InvoiceRecord>;
}
