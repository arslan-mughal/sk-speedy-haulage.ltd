"use client";

import Link from "next/link";
import { CalendarClock } from "lucide-react";
import type { InvoiceRecord } from "@/domain/entities/invoice";
import { balanceDuePence, isOverdue } from "@/domain/entities/invoice";
import { formatDate } from "@/lib/format";
import { InvoiceStatusBadge } from "@/presentation/components/admin/invoice-status-badge";
import { Badge } from "@/presentation/components/ui/badge";

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function InvoicesTable({ records }: { records: InvoiceRecord[] }) {
  if (records.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
        No invoices yet — raise one from a completed job, or create one from scratch.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {records.map((invoice) => (
        <Link
          key={invoice.id}
          href={`/admin/invoices/${invoice.id}`}
          className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-4 transition-colors hover:border-ink/20 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {invoice.customerName}{" "}
              <span className="font-mono text-xs font-normal text-slate">{invoice.invoiceNumber}</span>
            </p>
            <p className="mt-1 text-xs text-slate">
              Issued {formatDate(invoice.issueDate)}
              {invoice.jobNumber && ` · ${invoice.jobNumber}`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-xs text-slate">
            <span className="font-semibold text-ink">{formatPence(balanceDuePence(invoice))} due</span>
            {isOverdue(invoice) && (
              <Badge tone="danger" className="gap-1">
                <CalendarClock className="h-3 w-3 shrink-0" /> Overdue
              </Badge>
            )}
            <InvoiceStatusBadge status={invoice.status} />
          </div>
        </Link>
      ))}
    </div>
  );
}
