import { prisma } from "@/infrastructure/db/prisma";
import type {
  InvoiceRepository,
  ListInvoicesArgs,
  ListInvoicesResult,
} from "@/application/ports/invoice-repository";
import type {
  InvoiceInput,
  InvoiceRecord,
  InvoiceStatus,
  InvoicePaymentMethod,
  InvoiceLineItemInput,
} from "@/domain/entities/invoice";
import type { Prisma } from "@prisma/client";

const include = {
  jobSheet: { select: { id: true, jobNumber: true } },
  lineItems: { orderBy: { sortOrder: "asc" as const } },
  payments: { orderBy: { paidAt: "asc" as const } },
} satisfies Prisma.InvoiceInclude;

type InvoiceWithRelations = Prisma.InvoiceGetPayload<{ include: typeof include }>;
type TxClient = Prisma.TransactionClient;

function toRecord(row: InvoiceWithRelations): InvoiceRecord {
  return {
    id: row.id,
    invoiceNumber: row.invoiceNumber,
    jobSheetId: row.jobSheetId ?? undefined,
    jobNumber: row.jobSheet?.jobNumber ?? undefined,

    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    billingAddress: row.billingAddress ?? undefined,

    issueDate: row.issueDate.toISOString(),
    dueDate: row.dueDate ? row.dueDate.toISOString() : undefined,

    vatRate: row.vatRate,
    subtotalPence: row.subtotalPence,
    vatAmountPence: row.vatAmountPence,
    totalPence: row.totalPence,
    amountPaidPence: row.amountPaidPence,

    status: row.status as InvoiceStatus,
    notes: row.notes ?? undefined,
    paymentTerms: row.paymentTerms ?? undefined,

    sentAt: row.sentAt ? row.sentAt.toISOString() : undefined,
    paidAt: row.paidAt ? row.paidAt.toISOString() : undefined,

    lineItems: row.lineItems.map((li) => ({
      id: li.id,
      description: li.description,
      quantity: li.quantity,
      unitPricePence: li.unitPricePence,
      amountPence: li.amountPence,
      sortOrder: li.sortOrder,
    })),
    payments: row.payments.map((p) => ({
      id: p.id,
      amountPence: p.amountPence,
      method: p.method as InvoicePaymentMethod,
      paidAt: p.paidAt.toISOString(),
      note: p.note ?? undefined,
      createdAt: p.createdAt.toISOString(),
    })),

    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Re-totals an invoice from its line items and payments, and auto-transitions
 * status where the money makes the answer unambiguous — a fully-paid invoice
 * is PAID regardless of what the status dropdown last said, and a payment
 * removed from a PAID invoice falls back to SENT (or DRAFT if it was never
 * sent). CANCELLED is never touched automatically — that's a deliberate
 * office decision, not a side effect of a payment edit.
 */
async function recomputeTotals(tx: TxClient, invoiceId: string): Promise<void> {
  const [lineItems, payments, invoice] = await Promise.all([
    tx.invoiceLineItem.findMany({ where: { invoiceId } }),
    tx.invoicePayment.findMany({ where: { invoiceId } }),
    tx.invoice.findUniqueOrThrow({ where: { id: invoiceId } }),
  ]);

  const subtotalPence = lineItems.reduce((sum, li) => sum + li.amountPence, 0);
  const vatAmountPence = Math.round((subtotalPence * invoice.vatRate) / 100);
  const totalPence = subtotalPence + vatAmountPence;
  const amountPaidPence = payments.reduce((sum, p) => sum + p.amountPence, 0);

  let status = invoice.status;
  let paidAt = invoice.paidAt;

  if (invoice.status !== "CANCELLED") {
    if (totalPence > 0 && amountPaidPence >= totalPence) {
      status = "PAID";
      paidAt = paidAt ?? new Date();
    } else if (amountPaidPence > 0) {
      status = "PARTIALLY_PAID";
      paidAt = null;
    } else if (invoice.status === "PAID" || invoice.status === "PARTIALLY_PAID") {
      // A payment was removed — fall back to where it would logically sit.
      status = invoice.sentAt ? "SENT" : "DRAFT";
      paidAt = null;
    }
  }

  await tx.invoice.update({
    where: { id: invoiceId },
    data: { subtotalPence, vatAmountPence, totalPence, amountPaidPence, status, paidAt },
  });
}

/**
 * The invoice's own identifying number. Pass the source job sheet's
 * `jobNumber` when raising an invoice from a job (see createFromJobSheet
 * below) — the same number then identifies this move across the lead, job
 * sheet, and invoice (see generateJobNumber in job-sheet.ts for where that
 * chain starts). Falls back to the pre-existing sequential "INV-####"
 * scheme for standalone invoices with no job sheet to inherit from.
 */
async function generateInvoiceNumber(tx: TxClient, preferredNumber?: string): Promise<string> {
  if (preferredNumber) return preferredNumber;
  const last = await tx.invoice.findFirst({
    orderBy: { createdAt: "desc" },
    select: { invoiceNumber: true },
  });
  let next = 1001;
  const match = last?.invoiceNumber.match(/(\d+)$/);
  if (match && match[1]) next = parseInt(match[1], 10) + 1;
  return `INV-${next}`;
}

function lineItemsToData(items: InvoiceLineItemInput[]) {
  return items.map((item, index) => ({
    description: item.description,
    quantity: item.quantity,
    unitPricePence: item.unitPricePence,
    amountPence: item.quantity * item.unitPricePence,
    sortOrder: index,
  }));
}

function inputToData(input: Partial<InvoiceInput>): Prisma.InvoiceUpdateInput {
  const data: Prisma.InvoiceUpdateInput = {};

  if (input.customerName !== undefined) data.customerName = input.customerName;
  if (input.customerEmail !== undefined) data.customerEmail = input.customerEmail;
  if (input.customerPhone !== undefined) data.customerPhone = input.customerPhone;
  if (input.billingAddress !== undefined) data.billingAddress = input.billingAddress;

  if (input.issueDate !== undefined) data.issueDate = new Date(input.issueDate);
  if (input.dueDate !== undefined) data.dueDate = input.dueDate ? new Date(input.dueDate) : null;

  if (input.vatRate !== undefined) data.vatRate = input.vatRate;

  if (input.notes !== undefined) data.notes = input.notes;
  if (input.paymentTerms !== undefined) data.paymentTerms = input.paymentTerms;

  return data;
}

export class PrismaInvoiceRepository implements InvoiceRepository {
  async create(input: InvoiceInput): Promise<InvoiceRecord> {
    // If this invoice is linked to a job sheet at creation time, reuse that
    // job's number for the same reason createFromJobSheet does below — one
    // number identifies the move everywhere. Safe from collisions: a job
    // sheet can have at most one invoice (Invoice.jobSheetId is unique).
    const linkedJob = input.jobSheetId
      ? await prisma.jobSheet.findUnique({ where: { id: input.jobSheetId }, select: { jobNumber: true } })
      : null;

    const id = await prisma.$transaction(async (tx) => {
      const invoiceNumber = await generateInvoiceNumber(tx, linkedJob?.jobNumber);
      const created = await tx.invoice.create({
        data: {
          invoiceNumber,
          status: "DRAFT",
          ...inputToData(input),
          jobSheetId: input.jobSheetId,
          lineItems: { create: lineItemsToData(input.lineItems) },
        } as Prisma.InvoiceCreateInput,
      });
      await recomputeTotals(tx, created.id);
      return created.id;
    });

    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async createFromJobSheet(
    jobSheetId: string,
    lineItems: InvoiceLineItemInput[],
    extra: Partial<InvoiceInput>
  ): Promise<InvoiceRecord> {
    const job = await prisma.jobSheet.findUniqueOrThrow({ where: { id: jobSheetId } });

    const id = await prisma.$transaction(async (tx) => {
      // Reuse the job sheet's own number — which, for a job converted from
      // a booked lead, is itself the lead's original reference (see
      // generateJobNumber in job-sheet.ts). Safe from collisions the same
      // way as above: Invoice.jobSheetId is unique.
      const invoiceNumber = await generateInvoiceNumber(tx, job.jobNumber);
      const created = await tx.invoice.create({
        data: {
          invoiceNumber,
          status: "DRAFT",
          jobSheetId,
          customerName: job.customerName,
          customerEmail: job.customerEmail,
          customerPhone: job.customerPhone,
          vatRate: 0,
          ...inputToData(extra),
          lineItems: { create: lineItemsToData(lineItems) },
        } as Prisma.InvoiceCreateInput,
      });
      await recomputeTotals(tx, created.id);
      return created.id;
    });

    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async findById(id: string): Promise<InvoiceRecord | null> {
    const row = await prisma.invoice.findUnique({ where: { id }, include });
    return row ? toRecord(row) : null;
  }

  async list({ status, page, pageSize }: ListInvoicesArgs): Promise<ListInvoicesResult> {
    const where: Prisma.InvoiceWhereInput = status ? { status } : {};

    const [rows, total, outstanding] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include,
        orderBy: { issueDate: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.invoice.count({ where }),
      prisma.invoice.aggregate({
        where: { status: { notIn: ["CANCELLED", "PAID"] } },
        _sum: { totalPence: true, amountPaidPence: true },
      }),
    ]);

    const totalOutstandingPence =
      (outstanding._sum.totalPence ?? 0) - (outstanding._sum.amountPaidPence ?? 0);

    return { records: rows.map(toRecord), total, totalOutstandingPence };
  }

  async countOverdue(): Promise<number> {
    return prisma.invoice.count({
      where: {
        status: { in: ["SENT", "PARTIALLY_PAID"] },
        dueDate: { lt: new Date() },
      },
    });
  }

  async update(id: string, input: Partial<InvoiceInput>): Promise<InvoiceRecord> {
    await prisma.$transaction(async (tx) => {
      await tx.invoice.update({ where: { id }, data: inputToData(input) });
      await recomputeTotals(tx, id);
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async updateStatus(id: string, status: InvoiceStatus): Promise<InvoiceRecord> {
    await prisma.invoice.update({
      where: { id },
      data: {
        status,
        paidAt: status === "PAID" ? new Date() : status === "CANCELLED" ? undefined : null,
      },
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async markSent(id: string): Promise<InvoiceRecord> {
    const row = await prisma.invoice.update({
      where: { id },
      data: { status: "SENT", sentAt: new Date() },
      include,
    });
    return toRecord(row);
  }

  async addLineItem(id: string, item: InvoiceLineItemInput): Promise<InvoiceRecord> {
    await prisma.$transaction(async (tx) => {
      const count = await tx.invoiceLineItem.count({ where: { invoiceId: id } });
      await tx.invoiceLineItem.create({
        data: {
          invoiceId: id,
          description: item.description,
          quantity: item.quantity,
          unitPricePence: item.unitPricePence,
          amountPence: item.quantity * item.unitPricePence,
          sortOrder: count,
        },
      });
      await recomputeTotals(tx, id);
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async updateLineItem(id: string, lineItemId: string, item: InvoiceLineItemInput): Promise<InvoiceRecord> {
    await prisma.$transaction(async (tx) => {
      await tx.invoiceLineItem.update({
        where: { id: lineItemId },
        data: {
          description: item.description,
          quantity: item.quantity,
          unitPricePence: item.unitPricePence,
          amountPence: item.quantity * item.unitPricePence,
        },
      });
      await recomputeTotals(tx, id);
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async deleteLineItem(id: string, lineItemId: string): Promise<InvoiceRecord> {
    await prisma.$transaction(async (tx) => {
      await tx.invoiceLineItem.delete({ where: { id: lineItemId } });
      await recomputeTotals(tx, id);
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async addPayment(
    id: string,
    amountPence: number,
    method: InvoicePaymentMethod,
    paidAt?: string,
    note?: string
  ): Promise<InvoiceRecord> {
    await prisma.$transaction(async (tx) => {
      await tx.invoicePayment.create({
        data: { invoiceId: id, amountPence, method, paidAt: paidAt ? new Date(paidAt) : new Date(), note },
      });
      await recomputeTotals(tx, id);
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }

  async deletePayment(id: string, paymentId: string): Promise<InvoiceRecord> {
    await prisma.$transaction(async (tx) => {
      await tx.invoicePayment.delete({ where: { id: paymentId } });
      await recomputeTotals(tx, id);
    });
    return this.findById(id) as Promise<InvoiceRecord>;
  }
}
