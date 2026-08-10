import { NextResponse } from "next/server";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { generateInvoicePdf } from "@/infrastructure/pdf/generate-invoice-pdf";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaInvoiceRepository();

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const record = await repository.findById(id);
  if (!record) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });

  const settings = await getSiteSettings();
  const buffer = await generateInvoicePdf(settings, record);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${record.invoiceNumber}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
