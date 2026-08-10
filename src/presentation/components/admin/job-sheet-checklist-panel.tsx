"use client";

import { useState } from "react";
import type { JobSheetRecord } from "@/domain/entities/job-sheet";
import { JOB_STAGES, JOB_STAGE_LABELS } from "@/domain/entities/job-sheet";
import { CheckboxItem } from "@/presentation/components/ui/form-fields";

export function JobSheetChecklistPanel({
  job,
  onChange,
}: {
  job: JobSheetRecord;
  onChange: (job: JobSheetRecord) => void;
}) {
  const [saving, setSaving] = useState(false);

  async function toggleItem(itemId: string) {
    const nextChecklist = job.checklist.map((item) =>
      item.id === itemId
        ? { ...item, checked: !item.checked, checkedAt: !item.checked ? new Date().toISOString() : undefined }
        : item
    );
    setSaving(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/checklist`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checklist: nextChecklist }),
    });
    setSaving(false);
    if (res.ok) onChange(await res.json());
  }

  const total = job.checklist.length;
  const done = job.checklist.filter((i) => i.checked).length;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">Checklist</h3>
        <span className="text-xs text-slate">{done} / {total} complete</span>
      </div>
      {JOB_STAGES.map((stage) => {
        const items = job.checklist.filter((i) => i.stage === stage);
        if (items.length === 0) return null;
        return (
          <div key={stage} className="flex flex-col gap-2">
            <p className="label-eyebrow text-[11px] text-amber-dark">{JOB_STAGE_LABELS[stage]}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {items.map((item) => (
                <CheckboxItem
                  key={item.id}
                  label={item.label}
                  checked={item.checked}
                  disabled={saving}
                  onChange={() => toggleItem(item.id)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
