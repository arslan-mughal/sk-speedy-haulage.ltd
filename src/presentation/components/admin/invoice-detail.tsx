"use client";

import { useState } from "react";
import Link from "next/link";
import { FileDown, Send, Loader2, CalendarClock } from "lucide-react";
import type { InvoiceRecord, InvoiceStatus } from "@/domain/entities/invoice";
import { INVOICE_STATUSES, balanceDuePence, isOverdue } from "@/domain/entities/invoice";
import { formatDate } from "@/lib/format";
import { InvoiceStatusBadge, invoiceStatusConfig } from "@/presentation/components/admin/invoice-status-badge";
import { InvoiceLineItemsPanel } from "@/presentation/components/admin/invoice-line-items-panel";
import { InvoicePaymentsPanel } from "@/presentation/components/admin/invoice-payments-panel";
import { Badge } from "@/presentation/components/ui/badge";
import { Button } from "@/presentation/components/ui/button";

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function InvoiceDetail({ initialInvoice }: { initialInvoice: InvoiceRecord }) {
  const [invoice, setInvoice] = useState(initialInvoice);
  const [statusBusy, setStatusBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  async function handleStatusChange(status: InvoiceStatus) {
    setStatusBusy(true);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setStatusBusy(false);
    if (res.ok) setInvoice(await res.json());
  }

  async function handleSend() {
    setSending(true);
    setSendError(null);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/send`, { method: "POST" });
    setSending(false);
    if (res.ok) {
      setInvoice(await res.json());
    } else {
      const body = await res.json().catch(() => ({}));
      setSendError(body.error ?? "Failed to send invoice.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate">{invoice.invoiceNumber}</p>
          <h1 className="font-display text-2xl font-extrabold text-ink">{invoice.customerName}</h1>
          <p className="mt-1 text-sm text-slate">
            Issued {formatDate(invoice.issueDate)}
            {invoice.dueDate && ` · Due ${formatDate(invoice.dueDate)}`}
            {invoice.jobNumber && invoice.jobSheetId && (
              <>
                {" · "}
                <Link href={`/admin/job-sheets/${invoice.jobSheetId}`} className="text-route hover:underline">
                  {invoice.jobNumber}
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isOverdue(invoice) && (
            <Badge tone="danger" className="gap-1">
              <CalendarClock className="h-3 w-3 shrink-0" /> Overdue
            </Badge>
          )}
          <InvoiceStatusBadge status={invoice.status} />
          <a
            href={`/api/admin/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink hover:bg-ink/5"
          >
            <FileDown className="h-3.5 w-3.5 shrink-0" /> Download PDF
          </a>
          <Button type="button" size="sm" onClick={handleSend} disabled={sending || invoice.status === "CANCELLED"}>
            {sending ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Send className="h-4 w-4 shrink-0" />}
            {invoice.sentAt ? "Resend" : "Send"} to customer
          </Button>
        </div>
      </div>

      {sendError && <p className="text-sm font-medium text-danger">{sendError}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-ink/10 bg-white p-4">
          <p className="text-xs text-slate">Total</p>
          <p className="font-display text-lg font-bold text-ink">{formatPence(invoice.totalPence)}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-4">
          <p className="text-xs text-slate">Paid</p>
          <p className="font-display text-lg font-bold text-success">{formatPence(invoice.amountPaidPence)}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-4">
          <p className="text-xs text-slate">Balance due</p>
          <p className="font-display text-lg font-bold text-ink">{formatPence(balanceDuePence(invoice))}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-4">
          <label className="text-xs text-slate" htmlFor="invoice-status">Status</label>
          <select
            id="invoice-status"
            value={invoice.status}
            disabled={statusBusy}
            onChange={(e) => handleStatusChange(e.target.value as InvoiceStatus)}
            className="mt-1 block w-full rounded-lg border border-ink/15 bg-white px-2 py-1 text-sm text-ink"
          >
            {INVOICE_STATUSES.map((s) => (
              <option key={s} value={s}>{invoiceStatusConfig[s].label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2">
        <div>
          <p className="font-medium text-ink">Bill to</p>
          <p className="text-slate">{invoice.customerName}</p>
          {invoice.billingAddress && <p className="whitespace-pre-wrap text-slate">{invoice.billingAddress}</p>}
          <p className="text-slate">{invoice.customerEmail}</p>
          <p className="text-slate">{invoice.customerPhone}</p>
        </div>
        {(invoice.notes || invoice.paymentTerms) && (
          <div>
            {invoice.paymentTerms && (
              <>
                <p className="font-medium text-ink">Payment terms</p>
                <p className="text-slate">{invoice.paymentTerms}</p>
              </>
            )}
            {invoice.notes && (
              <>
                <p className="mt-2 font-medium text-ink">Notes</p>
                <p className="whitespace-pre-wrap text-slate">{invoice.notes}</p>
              </>
            )}
          </div>
        )}
      </div>

      <InvoiceLineItemsPanel invoice={invoice} onChange={setInvoice} />
      <InvoicePaymentsPanel invoice={invoice} onChange={setInvoice} />
    </div>
  );
}
