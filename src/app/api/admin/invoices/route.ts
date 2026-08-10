import { NextResponse } from "next/server";
import { createInvoice } from "@/application/use-cases/create-invoice";
import { listInvoices } from "@/application/use-cases/list-invoices";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { invoiceFormSchema } from "@/application/dto/invoice-schema";
import { INVOICE_STATUSES } from "@/domain/entities/invoice";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaInvoiceRepository();

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status = INVOICE_STATUSES.find((s) => s === statusParam);
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const result = await listInvoices(repository, { status, page, pageSize: 20 });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = invoiceFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invoice", issues: parsed.error.issues }, { status: 422 });
  }

  const record = await createInvoice(repository, parsed.data);
  return NextResponse.json(record, { status: 201 });
}
