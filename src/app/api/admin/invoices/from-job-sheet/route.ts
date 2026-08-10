import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createInvoiceFromJobSheet,
  JobSheetNotFoundError,
  InvoiceAlreadyExistsForJobError,
} from "@/application/use-cases/create-invoice-from-job-sheet";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { invoiceLineItemSchema, invoiceUpdateSchema } from "@/application/dto/invoice-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const invoiceRepository = new PrismaInvoiceRepository();
const jobRepository = new PrismaJobSheetRepository();

const bodySchema = z.object({
  jobSheetId: z.string().min(1),
  lineItems: z.array(invoiceLineItemSchema).min(1, "Add at least one line item"),
  extra: invoiceUpdateSchema.optional(),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 422 });
  }

  try {
    const record = await createInvoiceFromJobSheet(
      invoiceRepository,
      jobRepository,
      parsed.data.jobSheetId,
      parsed.data.lineItems,
      parsed.data.extra ?? {}
    );
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    if (error instanceof JobSheetNotFoundError) {
      return NextResponse.json({ error: "Job sheet not found" }, { status: 404 });
    }
    if (error instanceof InvoiceAlreadyExistsForJobError) {
      return NextResponse.json({ error: "An invoice already exists for this job sheet" }, { status: 409 });
    }
    console.error("Failed to create invoice from job sheet", error);
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 });
  }
}
