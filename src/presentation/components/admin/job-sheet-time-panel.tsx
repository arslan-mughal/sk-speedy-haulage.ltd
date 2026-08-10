"use client";

import { useState } from "react";
import { Play, Square } from "lucide-react";
import type { JobSheetRecord, JobStage } from "@/domain/entities/job-sheet";
import { JOB_STAGES, JOB_STAGE_LABELS } from "@/domain/entities/job-sheet";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/presentation/components/ui/button";

function durationLabel(clockIn: string, clockOut?: string): string {
  const end = clockOut ? new Date(clockOut) : new Date();
  const minutes = Math.round((end.getTime() - new Date(clockIn).getTime()) / 60000);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function JobSheetTimePanel({
  job,
  onChange,
}: {
  job: JobSheetRecord;
  onChange: (job: JobSheetRecord) => void;
}) {
  const [crewId, setCrewId] = useState(job.crew[0]?.crewId ?? "");
  const [stage, setStage] = useState<JobStage>("PRE_MOVE");
  const [busy, setBusy] = useState(false);

  const activeLog = job.timeLogs.find((t) => t.crewId === crewId && !t.clockOut);

  async function clockIn() {
    if (!crewId) return;
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/time-logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clockIn", crewId, stage }),
    });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  async function clockOut(timeLogId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/time-logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clockOut", timeLogId }),
    });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <h3 className="font-display text-base font-bold text-ink">Time tracking</h3>

      {job.crew.length === 0 ? (
        <p className="text-sm text-slate">Assign crew to this job before logging time.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-2 border-b border-ink/10 pb-4">
          <select value={crewId} onChange={(e) => setCrewId(e.target.value)} className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink">
            {job.crew.map((c) => (
              <option key={c.crewId} value={c.crewId}>{c.name}</option>
            ))}
          </select>
          <select value={stage} onChange={(e) => setStage(e.target.value as JobStage)} className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink">
            {JOB_STAGES.map((s) => (
              <option key={s} value={s}>{JOB_STAGE_LABELS[s]}</option>
            ))}
          </select>
          {activeLog ? (
            <Button type="button" size="sm" variant="outline" onClick={() => clockOut(activeLog.id)} disabled={busy} className="text-danger hover:bg-danger-light">
              <Square className="h-4 w-4 shrink-0" /> Clock out
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={clockIn} disabled={busy}>
              <Play className="h-4 w-4 shrink-0" /> Clock in
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {job.timeLogs.length === 0 && <p className="text-sm text-slate">No time logged yet.</p>}
        {[...job.timeLogs].reverse().map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm">
            <div>
              <p className="font-medium text-ink">{t.crewName} · {JOB_STAGE_LABELS[t.stage]}</p>
              <p className="text-xs text-slate">
                {formatDateTime(t.clockIn)} {t.clockOut ? `→ ${formatDateTime(t.clockOut)}` : "(in progress)"}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-ink">{durationLabel(t.clockIn, t.clockOut)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
