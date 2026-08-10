import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { listInvoices } from "@/application/use-cases/list-invoices";
import { INVOICE_STATUSES, type InvoiceStatus } from "@/domain/entities/invoice";
import { invoiceStatusConfig } from "@/presentation/components/admin/invoice-status-badge";
import { InvoicesTable } from "@/presentation/components/admin/invoices-table";
import { Pagination } from "@/presentation/components/admin/pagination";
import { Button } from "@/presentation/components/ui/button";
import { TabList, TabLink } from "@/presentation/components/ui/tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invoices",
  robots: { index: false, follow: false },
};

const repository = new PrismaInvoiceRepository();
const PAGE_SIZE = 20;

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const { status: statusParam, page: pageParam } = await searchParams;
  const status = INVOICE_STATUSES.find((s) => s === statusParam);
  const page = Math.max(1, Number(pageParam) || 1);

  const { records, total, totalOutstandingPence } = await listInvoices(repository, { status, page, pageSize: PAGE_SIZE });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (targetPage > 1) params.set("page", String(targetPage));
    const query = params.toString();
    return `/admin/invoices${query ? `?${query}` : ""}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Invoices</h1>
          <p className="mt-1 text-sm text-slate">
            {total} invoices · {formatPence(totalOutstandingPence)} outstanding
          </p>
        </div>
        <Link href="/admin/invoices/new">
          <Button size="sm">
            <Plus className="h-4 w-4 shrink-0" />
            New invoice
          </Button>
        </Link>
      </div>

      <TabList label="Filter invoices by status">
        <TabLink href="/admin/invoices" active={!status}>
          All
        </TabLink>
        {INVOICE_STATUSES.map((s: InvoiceStatus) => (
          <TabLink key={s} href={`/admin/invoices?status=${s}`} active={status === s}>
            {invoiceStatusConfig[s].label}
          </TabLink>
        ))}
      </TabList>

      <InvoicesTable key={`${status ?? "all"}-${page}`} records={records} />

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
