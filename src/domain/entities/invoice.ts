/**
 * Domain-level types for invoicing. An invoice can be raised from a
 * completed JobSheet (customer details are copied across as a snapshot,
 * same pattern used everywhere else in this codebase) or created
 * standalone for charges with no matching job — storage, cancellation
 * fees, etc.
 *
 * Line items and payments are relational records, not JSON — see the
 * comment above the Invoice model in prisma/schema.prisma for why.
 * Totals are always server-computed; nothing here trusts a client total.
 */

export const INVOICE_STATUSES = ["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "CANCELLED"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_PAYMENT_METHODS = ["CASH", "CARD", "BANK_TRANSFER", "CHEQUE", "OTHER"] as const;
export type InvoicePaymentMethod = (typeof INVOICE_PAYMENT_METHODS)[number];

export interface InvoiceLineItemInput {
  description: string;
  quantity: number;
  unitPricePence: number;
}

export interface InvoiceLineItemRecord extends InvoiceLineItemInput {
  id: string;
  amountPence: number;
  sortOrder: number;
}

export interface InvoicePaymentInput {
  amountPence: number;
  method: InvoicePaymentMethod;
  paidAt?: string;
  note?: string;
}

export interface InvoicePaymentRecord extends InvoicePaymentInput {
  id: string;
  createdAt: string;
  // Narrowed from InvoicePaymentInput's optional paidAt: the database
  // column defaults to now() (see PrismaInvoiceRepository.addPayment /
  // schema.prisma InvoicePayment.paidAt), so every *stored* payment always
  // has one — only a not-yet-created payment input can omit it.
  paidAt: string;
}

export interface InvoiceInput {
  jobSheetId?: string;

  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress?: string;

  issueDate?: string;
  dueDate?: string;

  vatRate: number;

  notes?: string;
  paymentTerms?: string;

  /** At least one line item is required to raise an invoice. */
  lineItems: InvoiceLineItemInput[];
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  jobSheetId?: string;
  jobNumber?: string; // convenience — the linked job's number, if any

  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress?: string;

  issueDate: string;
  dueDate?: string;

  vatRate: number;
  subtotalPence: number;
  vatAmountPence: number;
  totalPence: number;
  amountPaidPence: number;

  status: InvoiceStatus;
  notes?: string;
  paymentTerms?: string;

  sentAt?: string;
  paidAt?: string;

  lineItems: InvoiceLineItemRecord[];
  payments: InvoicePaymentRecord[];

  createdAt: string;
  updatedAt: string;
}

export function balanceDuePence(invoice: Pick<InvoiceRecord, "totalPence" | "amountPaidPence">): number {
  return Math.max(0, invoice.totalPence - invoice.amountPaidPence);
}

export function isOverdue(invoice: Pick<InvoiceRecord, "status" | "dueDate">): boolean {
  if (invoice.status === "PAID" || invoice.status === "CANCELLED" || invoice.status === "DRAFT") return false;
  if (!invoice.dueDate) return false;
  return new Date(invoice.dueDate).getTime() < Date.now();
}
