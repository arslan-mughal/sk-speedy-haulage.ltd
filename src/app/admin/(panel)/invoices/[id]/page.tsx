import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { InvoiceDetail } from "@/presentation/components/admin/invoice-detail";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invoice",
  robots: { index: false, follow: false },
};

const repository = new PrismaInvoiceRepository();

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await repository.findById(id);
  if (!invoice) notFound();

  return <InvoiceDetail initialInvoice={invoice} />;
}
