import { NextResponse } from "next/server";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { invoiceLineItemSchema } from "@/application/dto/invoice-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaInvoiceRepository();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; lineItemId: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id, lineItemId } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = invoiceLineItemSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid line item" }, { status: 422 });

  const record = await repository.updateLineItem(id, lineItemId, parsed.data);
  return NextResponse.json(record);
}
