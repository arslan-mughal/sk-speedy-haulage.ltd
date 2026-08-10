import { NextResponse } from "next/server";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { invoiceLineItemSchema } from "@/application/dto/invoice-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaInvoiceRepository();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = invoiceLineItemSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid line item" }, { status: 422 });

  const record = await repository.addLineItem(id, parsed.data);
  return NextResponse.json(record, { status: 201 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const lineItemId = searchParams.get("lineItemId");
  if (!lineItemId) return NextResponse.json({ error: "lineItemId is required" }, { status: 400 });

  const record = await repository.deleteLineItem(id, lineItemId);
  return NextResponse.json(record);
}
