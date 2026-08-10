"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { JobSheetRecord } from "@/domain/entities/job-sheet";
import { Button } from "@/presentation/components/ui/button";

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function JobSheetChargesPanel({
  job,
  onChange,
}: {
  job: JobSheetRecord;
  onChange: (job: JobSheetRecord) => void;
}) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const total = job.charges.reduce((sum, c) => sum + c.amountPence, 0);

  async function addCharge() {
    const parsedAmount = Math.round(Number(amount) * 100);
    if (!label.trim() || Number.isNaN(parsedAmount)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/charges`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, amountPence: parsedAmount }),
    });
    setBusy(false);
    if (res.ok) {
      onChange(await res.json());
      setLabel("");
      setAmount("");
    }
  }

  async function deleteCharge(chargeId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/charges?chargeId=${chargeId}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">Additional charges</h3>
        <span className="text-sm font-semibold text-ink">Total: {formatPence(total)}</span>
      </div>

      <div className="flex flex-col gap-2">
        {job.charges.length === 0 && <p className="text-sm text-slate">No additional charges.</p>}
        {job.charges.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm">
            <span className="text-ink">{c.label}</span>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-ink">{formatPence(c.amountPence)}</span>
              <button type="button" onClick={() => deleteCharge(c.id)} disabled={busy} aria-label="Delete charge">
                <X className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Description (e.g. Extra stairs)"
          className="h-9 flex-1 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
        />
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="£ amount"
          inputMode="decimal"
          className="h-9 w-28 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
        />
        <Button type="button" size="sm" onClick={addCharge} disabled={busy}>
          <Plus className="h-4 w-4 shrink-0" /> Add
        </Button>
      </div>
    </div>
  );
}
