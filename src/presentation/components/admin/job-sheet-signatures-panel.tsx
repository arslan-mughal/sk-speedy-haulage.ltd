"use client";

import { useState } from "react";
import type { JobSheetRecord, JobSignatureType } from "@/domain/entities/job-sheet";
import { formatDateTime } from "@/lib/format";
import { SignaturePad } from "@/presentation/components/admin/signature-pad";
import { TextField } from "@/presentation/components/ui/form-fields";

export function JobSheetSignaturesPanel({
  job,
  onChange,
}: {
  job: JobSheetRecord;
  onChange: (job: JobSheetRecord) => void;
}) {
  const [type, setType] = useState<JobSignatureType>("CUSTOMER");
  const [signedName, setSignedName] = useState(job.customerName);
  const [busy, setBusy] = useState(false);

  async function handleSave(dataUrl: string) {
    if (!signedName.trim()) return;
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/signatures`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, signedName, dataUrl }),
    });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <h3 className="font-display text-base font-bold text-ink">Signatures</h3>

      {job.signatures.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {job.signatures.map((s) => (
            <div key={s.id} className="rounded-lg border border-ink/10 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.dataUrl} alt={`${s.signedName} signature`} className="h-16 object-contain" />
              <p className="mt-1 text-xs font-medium text-ink">{s.type === "CUSTOMER" ? "Customer" : "Crew"}: {s.signedName}</p>
              <p className="text-[11px] text-slate">{formatDateTime(s.signedAt)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-ink/10 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <select value={type} onChange={(e) => setType(e.target.value as JobSignatureType)} className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink">
            <option value="CUSTOMER">Customer</option>
            <option value="CREW">Crew</option>
          </select>
          <div className="min-w-[200px] flex-1">
            <TextField label="" id="signee-name" placeholder="Signee's name" value={signedName} onChange={(e) => setSignedName(e.target.value)} className="h-9" />
          </div>
        </div>
        <SignaturePad onSave={handleSave} />
        {busy && <p className="text-xs text-slate">Saving…</p>}
      </div>
    </div>
  );
}
