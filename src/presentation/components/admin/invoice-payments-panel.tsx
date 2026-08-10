"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { InvoiceRecord, InvoicePaymentMethod } from "@/domain/entities/invoice";
import { INVOICE_PAYMENT_METHODS, balanceDuePence } from "@/domain/entities/invoice";
import { formatDate } from "@/lib/format";
import { Button } from "@/presentation/components/ui/button";

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function InvoicePaymentsPanel({
  invoice,
  onChange,
}: {
  invoice: InvoiceRecord;
  onChange: (invoice: InvoiceRecord) => void;
}) {
  const balance = balanceDuePence(invoice);
  const [amount, setAmount] = useState(() => (balance / 100).toFixed(2));
  const [method, setMethod] = useState<InvoicePaymentMethod>("BANK_TRANSFER");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function addPayment() {
    const amountPence = Math.round(Number(amount) * 100);
    if (!amountPence || amountPence <= 0) return;
    setBusy(true);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountPence, method, note: note || undefined }),
    });
    setBusy(false);
    if (res.ok) {
      const updated: InvoiceRecord = await res.json();
      onChange(updated);
      setAmount((balanceDuePence(updated) / 100).toFixed(2));
      setNote("");
    }
  }

  async function deletePayment(paymentId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/payments?paymentId=${paymentId}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">Payments</h3>
        <span className="text-sm font-semibold text-ink">{formatPence(balance)} outstanding</span>
      </div>

      <div className="flex flex-col gap-2">
        {invoice.payments.length === 0 && <p className="text-sm text-slate">No payments recorded yet.</p>}
        {[...invoice.payments].reverse().map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm">
            <div>
              <p className="font-medium text-ink">
                {formatPence(p.amountPence)} · {p.method.replace("_", " ").toLowerCase()}
              </p>
              <p className="text-xs text-slate">
                {formatDate(p.paidAt)}
                {p.note ? ` · ${p.note}` : ""}
              </p>
            </div>
            <button type="button" onClick={() => deletePayment(p.id)} disabled={busy} aria-label="Delete payment">
              <Trash2 className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
            </button>
          </div>
        ))}
      </div>

      {balance > 0 && invoice.status !== "CANCELLED" && (
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="£ amount"
            inputMode="decimal"
            className="h-9 w-28 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
          />
          <select value={method} onChange={(e) => setMethod(e.target.value as InvoicePaymentMethod)} className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink">
            {INVOICE_PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>{m.replace("_", " ").toLowerCase()}</option>
            ))}
          </select>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            className="h-9 flex-1 min-w-[140px] rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
          />
          <Button type="button" size="sm" onClick={addPayment} disabled={busy}>
            <Plus className="h-4 w-4 shrink-0" /> Record payment
          </Button>
        </div>
      )}
    </div>
  );
}
