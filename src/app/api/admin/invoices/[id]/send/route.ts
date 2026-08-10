import { NextResponse } from "next/server";
import { sendInvoiceEmail, InvoiceNotFoundError } from "@/application/use-cases/send-invoice-email";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaInvoiceRepository();
const mailer = new NodemailerMailer();

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;

  try {
    const settings = await getSiteSettings();
    const record = await sendInvoiceEmail(repository, mailer, settings, id);
    return NextResponse.json(record);
  } catch (error) {
    if (error instanceof InvoiceNotFoundError) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    console.error("Failed to send invoice email", error);
    return NextResponse.json({ error: "Failed to send invoice" }, { status: 500 });
  }
}
