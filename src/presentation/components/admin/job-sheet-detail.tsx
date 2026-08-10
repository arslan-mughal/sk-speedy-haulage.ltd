"use client";

import { useState } from "react";
import Link from "next/link";
import { FileDown, MapPin, Receipt } from "lucide-react";
import type { JobSheetRecord, JobStatus } from "@/domain/entities/job-sheet";
import { JOB_STATUSES } from "@/domain/entities/job-sheet";
import type { CrewRecord } from "@/domain/entities/crew";
import type { VehicleRecord } from "@/domain/entities/vehicle";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { formatDateTime, formatDate } from "@/lib/format";
import { JobStatusBadge, jobStatusConfig } from "@/presentation/components/admin/job-status-badge";
import { JobSheetCrewVehiclePanel } from "@/presentation/components/admin/job-sheet-crew-vehicle-panel";
import { JobSheetChecklistPanel } from "@/presentation/components/admin/job-sheet-checklist-panel";
import { JobSheetTimePanel } from "@/presentation/components/admin/job-sheet-time-panel";
import { JobSheetPhotosPanel } from "@/presentation/components/admin/job-sheet-photos-panel";
import { JobSheetSignaturesPanel } from "@/presentation/components/admin/job-sheet-signatures-panel";
import { JobSheetChargesPanel } from "@/presentation/components/admin/job-sheet-charges-panel";
import { TextAreaField } from "@/presentation/components/ui/form-fields";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "crew", label: "Crew & Vehicle" },
  { id: "checklist", label: "Checklist" },
  { id: "time", label: "Time Tracking" },
  { id: "photos", label: "Photos" },
  { id: "signatures", label: "Signatures" },
  { id: "charges", label: "Charges" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** Resolves a job sheet's raw customFieldValues JSON against the current catalog for display. */
function resolveCustomAnswers(job: JobSheetRecord, catalog: CustomFieldRecord[]) {
  if (!job.customFieldValues) return [];
  const byKey = new Map(catalog.map((f) => [f.key, f]));
  return Object.entries(job.customFieldValues)
    .map(([key, value]) => {
      const field = byKey.get(key);
      const label = field?.label ?? key;
      const displayValue = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
      return { label, value: displayValue };
    })
    .filter((a) => a.value.trim().length > 0);
}

export function JobSheetDetail({
  initialJob,
  crewOptions,
  vehicleOptions,
  customFieldsCatalog,
}: {
  initialJob: JobSheetRecord;
  crewOptions: CrewRecord[];
  vehicleOptions: VehicleRecord[];
  customFieldsCatalog: CustomFieldRecord[];
}) {
  const [job, setJob] = useState(initialJob);
  const [tab, setTab] = useState<TabId>("overview");
  const [statusBusy, setStatusBusy] = useState(false);
  const [crewNotes, setCrewNotes] = useState(job.crewNotes ?? "");
  const [notesSaving, setNotesSaving] = useState(false);

  async function handleStatusChange(status: JobStatus) {
    setStatusBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setStatusBusy(false);
    if (res.ok) setJob(await res.json());
  }

  async function saveCrewNotes() {
    setNotesSaving(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/crew-notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ crewNotes }),
    });
    setNotesSaving(false);
    if (res.ok) setJob(await res.json());
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate">{job.jobNumber}</p>
          <h1 className="font-display text-2xl font-extrabold text-ink">{job.customerName}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate">
            <MapPin className="h-4 w-4 shrink-0" /> {job.pickup.postcode} → {job.drop.postcode}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <JobStatusBadge status={job.status} />
          <a
            href={`/api/admin/job-sheets/${job.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink hover:bg-ink/5"
          >
            <FileDown className="h-3.5 w-3.5 shrink-0" /> Download PDF
          </a>
          {job.invoice ? (
            <Link
              href={`/admin/invoices/${job.invoice.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink hover:bg-ink/5"
            >
              <Receipt className="h-3.5 w-3.5 shrink-0" /> View invoice
            </Link>
          ) : (
            <Link
              href={`/admin/invoices/new?fromJob=${job.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-cargo hover:bg-ink-dark"
            >
              <Receipt className="h-3.5 w-3.5 shrink-0" /> Create invoice
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-medium text-slate" htmlFor="job-status">Status</label>
        <select
          id="job-status"
          value={job.status}
          disabled={statusBusy}
          onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
          className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
        >
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>{jobStatusConfig[s].label}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-ink/10 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === t.id ? "bg-ink text-cargo" : "border border-ink/10 bg-white text-ink/70 hover:border-ink/20"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2">
            <div>
              <p className="font-medium text-ink">Customer</p>
              <p className="text-slate">{job.customerName}</p>
              <p className="text-slate">{job.customerPhone}</p>
              <p className="text-slate">{job.customerEmail}</p>
            </div>
            <div>
              <p className="font-medium text-ink">Schedule</p>
              <p className="text-slate">{job.moveDate ? formatDate(job.moveDate) : "No move date set"}</p>
              <p className="text-slate">
                {job.scheduledStart ? formatDateTime(job.scheduledStart) : "Not yet scheduled"}
                {job.scheduledEnd && ` → ${formatDateTime(job.scheduledEnd)}`}
              </p>
            </div>
            <div>
              <p className="font-medium text-ink">Collection</p>
              <p className="text-slate">{job.pickup.address}</p>
              <p className="text-xs text-slate">
                Floor {job.pickup.floor} · {job.pickup.hasLift ? "Lift available" : "No lift"} ·{" "}
                {job.pickup.parkingAvailable ? `${job.pickup.parkingDistanceMeters ?? 0}m from parking` : "No parking"}
              </p>
            </div>
            <div>
              <p className="font-medium text-ink">Delivery</p>
              <p className="text-slate">{job.drop.address}</p>
              <p className="text-xs text-slate">
                Floor {job.drop.floor} · {job.drop.hasLift ? "Lift available" : "No lift"} ·{" "}
                {job.drop.parkingAvailable ? `${job.drop.parkingDistanceMeters ?? 0}m from parking` : "No parking"}
              </p>
            </div>
            <div>
              <p className="font-medium text-ink">Services</p>
              <p className="text-slate">Disassembly: {job.needsDisassembly ? "Yes" : "No"}</p>
              <p className="text-slate">Packing: {job.packingService ? job.packingTypeLabel || "Requested" : "No"}</p>
              <p className="text-slate">Fragile items: {job.hasFragileItems ? "Yes" : "No"}</p>
            </div>
            {job.reviewRequest && (
              <div>
                <p className="font-medium text-ink">Review request</p>
                <p className="text-slate">
                  {job.reviewRequest.status === "SUBMITTED"
                    ? "Customer has submitted a review"
                    : job.reviewRequest.status === "FAILED"
                      ? "Failed to send — check email/WhatsApp config"
                      : "Sent, awaiting response"}
                </p>
                <p className="text-xs text-slate">
                  {job.reviewRequest.emailSentAt && `Emailed ${formatDateTime(job.reviewRequest.emailSentAt)}`}
                  {job.reviewRequest.whatsappSentAt && ` · WhatsApp sent ${formatDateTime(job.reviewRequest.whatsappSentAt)}`}
                </p>
                <Link href="/admin/reviews" className="text-xs font-medium text-route hover:underline">
                  View reviews
                </Link>
              </div>
            )}
            {job.internalNotes && (
              <div>
                <p className="font-medium text-ink">Office notes</p>
                <p className="whitespace-pre-wrap text-slate">{job.internalNotes}</p>
              </div>
            )}
            {(() => {
              const answers = resolveCustomAnswers(job, customFieldsCatalog);
              if (answers.length === 0) return null;
              return (
                <div className="sm:col-span-2">
                  <p className="font-medium text-ink">Custom answers</p>
                  <dl className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
                    {answers.map((a) => (
                      <div key={a.label} className="text-xs">
                        <dt className="text-slate">{a.label}</dt>
                        <dd className="text-ink">{a.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })()}
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-5">
            <h3 className="font-display text-base font-bold text-ink">Crew notes</h3>
            <TextAreaField
              label=""
              id="crew-notes"
              value={crewNotes}
              onChange={(e) => setCrewNotes(e.target.value)}
              placeholder="Notes added during the job — access issues, damage observed, customer requests…"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveCrewNotes}
                disabled={notesSaving}
                className="rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-cargo hover:bg-ink-dark"
              >
                Save notes
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "crew" && (
        <JobSheetCrewVehiclePanel job={job} crewOptions={crewOptions} vehicleOptions={vehicleOptions} onChange={setJob} />
      )}
      {tab === "checklist" && <JobSheetChecklistPanel job={job} onChange={setJob} />}
      {tab === "time" && <JobSheetTimePanel job={job} onChange={setJob} />}
      {tab === "photos" && <JobSheetPhotosPanel job={job} onChange={setJob} />}
      {tab === "signatures" && <JobSheetSignaturesPanel job={job} onChange={setJob} />}
      {tab === "charges" && <JobSheetChargesPanel job={job} onChange={setJob} />}
    </div>
  );
}
