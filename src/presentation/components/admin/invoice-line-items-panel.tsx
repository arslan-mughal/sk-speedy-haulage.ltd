"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import type { InvoiceRecord } from "@/domain/entities/invoice";
import { Button } from "@/presentation/components/ui/button";

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

interface DraftLine {
  description: string;
  quantity: string;
  unitPrice: string;
}

const emptyDraft: DraftLine = { description: "", quantity: "1", unitPrice: "" };

export function InvoiceLineItemsPanel({
  invoice,
  onChange,
}: {
  invoice: InvoiceRecord;
  onChange: (invoice: InvoiceRecord) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftLine>(emptyDraft);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const locked = invoice.status === "PAID" || invoice.status === "CANCELLED";

  function startEdit(item: InvoiceRecord["lineItems"][number]) {
    setEditingId(item.id);
    setDraft({ description: item.description, quantity: String(item.quantity), unitPrice: (item.unitPricePence / 100).toFixed(2) });
  }

  function toPayload() {
    const quantity = Math.max(1, Math.round(Number(draft.quantity)) || 1);
    const unitPricePence = Math.round((Number(draft.unitPrice) || 0) * 100);
    return { description: draft.description.trim(), quantity, unitPricePence };
  }

  async function saveEdit(lineItemId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/line-items/${lineItemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toPayload()),
    });
    setBusy(false);
    if (res.ok) {
      onChange(await res.json());
      setEditingId(null);
    }
  }

  async function saveNew() {
    setBusy(true);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/line-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toPayload()),
    });
    setBusy(false);
    if (res.ok) {
      onChange(await res.json());
      setAdding(false);
      setDraft(emptyDraft);
    }
  }

  async function deleteItem(lineItemId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/invoices/${invoice.id}/line-items?lineItemId=${lineItemId}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">Line items</h3>
        {!locked && !adding && (
          <Button type="button" size="sm" variant="outline" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4 shrink-0" /> Add line
          </Button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-xs text-slate">
              <th className="pb-2 font-medium">Description</th>
              <th className="pb-2 font-medium">Qty</th>
              <th className="pb-2 font-medium">Unit price</th>
              <th className="pb-2 text-right font-medium">Amount</th>
              {!locked && <th className="pb-2" />}
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((item) =>
              editingId === item.id ? (
                <tr key={item.id} className="border-b border-ink/5">
                  <td className="py-2 pr-2">
                    <input value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} className="h-8 w-full rounded border border-ink/15 px-2 text-sm" />
                  </td>
                  <td className="py-2 pr-2">
                    <input value={draft.quantity} onChange={(e) => setDraft((d) => ({ ...d, quantity: e.target.value }))} className="h-8 w-16 rounded border border-ink/15 px-2 text-sm" />
                  </td>
                  <td className="py-2 pr-2">
                    <input value={draft.unitPrice} onChange={(e) => setDraft((d) => ({ ...d, unitPrice: e.target.value }))} className="h-8 w-24 rounded border border-ink/15 px-2 text-sm" />
                  </td>
                  <td className="py-2 text-right text-ink">
                    {formatPence(Math.round((Number(draft.unitPrice) || 0) * 100) * (Math.round(Number(draft.quantity)) || 1))}
                  </td>
                  <td className="py-2 pl-2">
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => saveEdit(item.id)} disabled={busy} aria-label="Save">
                        <Check className="h-4 w-4 shrink-0 text-success" />
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} disabled={busy} aria-label="Cancel">
                        <X className="h-4 w-4 shrink-0 text-slate" />
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={item.id} className="border-b border-ink/5">
                  <td className="py-2 pr-2 text-ink">{item.description}</td>
                  <td className="py-2 pr-2 text-slate">{item.quantity}</td>
                  <td className="py-2 pr-2 text-slate">{formatPence(item.unitPricePence)}</td>
                  <td className="py-2 text-right font-medium text-ink">{formatPence(item.amountPence)}</td>
                  {!locked && (
                    <td className="py-2 pl-2">
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => startEdit(item)} aria-label="Edit line item">
                          <Pencil className="h-3.5 w-3.5 shrink-0 text-slate hover:text-ink" />
                        </button>
                        <button type="button" onClick={() => deleteItem(item.id)} disabled={busy || invoice.lineItems.length === 1} aria-label="Delete line item">
                          <Trash2 className="h-3.5 w-3.5 shrink-0 text-slate hover:text-danger" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              )
            )}
            {adding && (
              <tr>
                <td className="py-2 pr-2">
                  <input autoFocus value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} placeholder="Description" className="h-8 w-full rounded border border-ink/15 px-2 text-sm" />
                </td>
                <td className="py-2 pr-2">
                  <input value={draft.quantity} onChange={(e) => setDraft((d) => ({ ...d, quantity: e.target.value }))} className="h-8 w-16 rounded border border-ink/15 px-2 text-sm" />
                </td>
                <td className="py-2 pr-2">
                  <input value={draft.unitPrice} onChange={(e) => setDraft((d) => ({ ...d, unitPrice: e.target.value }))} placeholder="0.00" className="h-8 w-24 rounded border border-ink/15 px-2 text-sm" />
                </td>
                <td className="py-2 text-right text-ink">
                  {formatPence(Math.round((Number(draft.unitPrice) || 0) * 100) * (Math.round(Number(draft.quantity)) || 1))}
                </td>
                <td className="py-2 pl-2">
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={saveNew} disabled={busy || !draft.description.trim()} aria-label="Save">
                      <Check className="h-4 w-4 shrink-0 text-success" />
                    </button>
                    <button type="button" onClick={() => { setAdding(false); setDraft(emptyDraft); }} disabled={busy} aria-label="Cancel">
                      <X className="h-4 w-4 shrink-0 text-slate" />
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-end gap-1 border-t border-ink/10 pt-3 text-sm">
        <div className="flex w-52 justify-between text-slate">
          <span>Subtotal</span>
          <span className="font-medium text-ink">{formatPence(invoice.subtotalPence)}</span>
        </div>
        {invoice.vatRate > 0 && (
          <div className="flex w-52 justify-between text-slate">
            <span>VAT ({invoice.vatRate}%)</span>
            <span className="font-medium text-ink">{formatPence(invoice.vatAmountPence)}</span>
          </div>
        )}
        <div className="flex w-52 justify-between border-t border-ink/10 pt-1 font-semibold text-ink">
          <span>Total</span>
          <span>{formatPence(invoice.totalPence)}</span>
        </div>
      </div>
    </div>
  );
}
