"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, MapPin, CalendarCheck, XCircle, CheckCircle2, FileDown, ClipboardList } from "lucide-react";
import type { QuoteRequestRecord, QuoteStatus } from "@/domain/entities/quote-request";
import { QUOTE_STATUSES } from "@/domain/entities/quote-request";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { formatDate, formatDateTime } from "@/lib/format";
import { StatusBadge, statusConfig } from "@/presentation/components/admin/status-badge";
import { JobStatusBadge } from "@/presentation/components/admin/job-status-badge";
import type { JobStatus } from "@/domain/entities/job-sheet";
import { ReplyBox } from "@/presentation/components/admin/reply-box";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

const floorLabels: Record<number, string> = {
  0: "Ground floor",
  1: "1st floor",
  2: "2nd floor",
  3: "3rd floor",
  4: "4th floor",
  5: "5th floor",
};

function floorLabel(floor: number | undefined): string {
  if (floor === undefined) return "—";
  return floorLabels[floor] ?? `${floor}th floor+`;
}

function propertySummary(lead: QuoteRequestRecord): string {
  if (lead.propertyType === "HOUSE" && lead.house) {
    const beds = lead.house.bedrooms;
    return `House · ${beds === undefined ? "? bed" : beds === 0 ? "Studio" : `${beds} bed`} · ${lead.house.floors ?? "?"} floor(s)`;
  }
  if (lead.propertyType === "FLAT" && lead.flat) {
    const beds = lead.flat.bedrooms;
    return `Flat · ${beds === undefined ? "? bed" : beds === 0 ? "Studio" : `${beds} bed`}`;
  }
  if (lead.propertyType === "OFFICE" && lead.office) {
    return `Office · ${lead.office.sizeLabel || lead.office.size} · ${lead.office.deskCount ?? "?"} desks`;
  }
  return lead.propertyType;
}

/** Resolves a lead's raw customFields JSON (keyed by CustomField.key) against the current catalog for display. */
function customAnswers(lead: QuoteRequestRecord, catalog: CustomFieldRecord[]) {
  if (!lead.customFields) return [];
  const byKey = new Map(catalog.map((f) => [f.key, f]));
  return Object.entries(lead.customFields)
    .map(([key, value]) => {
      const field = byKey.get(key);
      const label = field?.label ?? key;
      const displayValue = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
      return { label, value: displayValue };
    })
    .filter((a) => a.value.trim().length > 0);
}

export function LeadsTable({ records, customFieldsCatalog }: { records: QuoteRequestRecord[]; customFieldsCatalog: CustomFieldRecord[] }) {
  const [leads, setLeads] = useState(records);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleStatusChange(id: string, status: QuoteStatus) {
    setUpdatingId(id);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        // Pick up the job sheet summary too — booking a lead auto-creates
        // one server-side (see PATCH /api/admin/leads), so this is how the
        // "View job sheet" link below appears without a page refresh.
        const updated = (await res.json()) as QuoteRequestRecord;
        setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function sendReply(id: string, message: string) {
    const res = await fetch(`/api/admin/leads/${id}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error("Failed to send reply");
    const updated = (await res.json()) as QuoteRequestRecord;
    setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
  }

  if (leads.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
        No leads yet — they&apos;ll show up here as customers submit quotes.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {leads.map((lead) => {
        const isExpanded = expandedId === lead.id;
        return (
          <div key={lead.id} className="rounded-2xl border border-ink/10 bg-white">
            <button
              type="button"
              onClick={() => setExpandedId(isExpanded ? null : lead.id)}
              className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-slate transition-transform",
                    isExpanded && "rotate-180"
                  )}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {lead.fullName}{" "}
                    <span className="font-mono text-xs font-normal text-slate">
                      {lead.reference}
                    </span>
                  </p>
                  <p className="truncate text-xs text-slate">
                    {lead.pickup.postcode} → {lead.drop.postcode} ·{" "}
                    {formatDateTime(lead.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-4">
                <StatusBadge status={lead.status} />
              </div>
            </button>

            {isExpanded && (
              <div className="border-t border-ink/10 px-4 py-5 sm:px-5">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="flex flex-col gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-route" />
                      <div>
                        <p className="font-medium text-ink">Collection</p>
                        <p className="text-slate">{lead.pickup.address}</p>
                        <p className="text-xs text-slate">
                          {floorLabel(lead.pickup.floor)} ·{" "}
                          {lead.pickup.hasLift ? "Lift available" : "No lift"} ·{" "}
                          {lead.pickup.parkingAvailable
                            ? `${lead.pickup.parkingDistanceMeters ?? 0}m from parking`
                            : "No parking"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-dark" />
                      <div>
                        <p className="font-medium text-ink">Delivery</p>
                        <p className="text-slate">{lead.drop.address}</p>
                        <p className="text-xs text-slate">
                          {floorLabel(lead.drop.floor)} ·{" "}
                          {lead.drop.hasLift ? "Lift available" : "No lift"} ·{" "}
                          {lead.drop.parkingAvailable
                            ? `${lead.drop.parkingDistanceMeters ?? 0}m from parking`
                            : "No parking"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 text-sm">
                    <div>
                      <p className="font-medium text-ink">Contact</p>
                      <p className="text-slate">{lead.email}</p>
                      <p className="text-slate">{lead.phone}</p>
                    </div>
                    <div>
                      <p className="font-medium text-ink">Property</p>
                      <p className="text-slate">
                        {propertySummary(lead)}
                        {lead.moveDate && ` · moving ${formatDate(lead.moveDate)}`}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-ink">Crew / van</p>
                      <p className="text-slate">{lead.crewSizeLabel || "—"}</p>
                    </div>
                    <div>
                      <p className="font-medium text-ink">Route</p>
                      <p className="text-slate">
                        {lead.approxDistanceMiles ? `${lead.approxDistanceMiles} miles` : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-ink">Assembly / disassembly</p>
                      <p className="text-slate">{lead.needsDisassembly ? "Yes" : "No"}</p>
                      {lead.needsDisassembly && lead.itemsForAssembly && (
                        <p className="text-xs text-slate">{lead.itemsForAssembly}</p>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-ink">Packing service</p>
                      <p className="text-slate">
                        {lead.packingService ? lead.packingTypeLabel ?? "Requested" : "No"}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-ink">Fragile / high-value items</p>
                      <p className="text-slate">{lead.hasFragileItems ? "Yes" : "No"}</p>
                      {lead.hasFragileItems && lead.fragileDetails && (
                        <p className="text-xs text-slate">{lead.fragileDetails}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-ink/10 pt-4 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">Inventory checklist</p>
                      <p className="mt-1 text-xs text-slate">
                        {lead.boxesEstimate ? `Approx. ${lead.boxesEstimate} boxes. ` : ""}
                        Full itemised checklist is in the quote PDF.
                      </p>
                    </div>
                    <a
                      href={`/api/quote/${lead.reference}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink hover:bg-ink/5"
                    >
                      <FileDown className="h-3.5 w-3.5 shrink-0" /> Download PDF
                    </a>
                  </div>
                  {lead.notes && (
                    <>
                      <p className="mt-3 font-medium text-ink">Notes for the crew</p>
                      <p className="mt-1 whitespace-pre-wrap text-slate">{lead.notes}</p>
                    </>
                  )}
                  {(() => {
                    const answers = customAnswers(lead, customFieldsCatalog);
                    if (answers.length === 0) return null;
                    return (
                      <>
                        <p className="mt-3 font-medium text-ink">Custom answers</p>
                        <dl className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
                          {answers.map((a) => (
                            <div key={a.label} className="text-xs">
                              <dt className="text-slate">{a.label}</dt>
                              <dd className="text-ink">{a.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </>
                    );
                  })()}
                </div>

                <div className="mt-5 flex flex-col gap-4 border-t border-ink/10 pt-4">
                  {lead.jobSheet && (
                    <Link
                      href={`/admin/job-sheets/${lead.jobSheet.id}`}
                      className="flex items-center gap-2 rounded-lg border border-route/20 bg-route-light/20 px-3 py-2 text-sm font-medium text-route hover:bg-route-light/40"
                    >
                      <ClipboardList className="h-4 w-4 shrink-0" />
                      Job sheet {lead.jobSheet.jobNumber}
                      <JobStatusBadge status={lead.jobSheet.status as JobStatus} />
                      <span className="ml-auto text-xs">View →</span>
                    </Link>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs font-medium text-slate" htmlFor={`status-${lead.id}`}>
                      Update status
                    </label>
                    <select
                      id={`status-${lead.id}`}
                      value={lead.status}
                      disabled={updatingId === lead.id}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value as QuoteStatus)}
                      className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
                    >
                      {QUOTE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {statusConfig[s].label}
                        </option>
                      ))}
                    </select>

                    <div className="ml-auto flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={updatingId === lead.id || lead.status === "BOOKED"}
                        onClick={() => handleStatusChange(lead.id, "BOOKED")}
                      >
                        <CalendarCheck className="h-4 w-4 shrink-0" /> Mark booked
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={updatingId === lead.id || lead.status === "COMPLETED"}
                        onClick={() => handleStatusChange(lead.id, "COMPLETED")}
                        className="text-success hover:bg-success-light"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Mark completed
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={updatingId === lead.id || lead.status === "DECLINED"}
                        onClick={() => handleStatusChange(lead.id, "DECLINED")}
                        className="text-danger hover:bg-danger-light"
                      >
                        <XCircle className="h-4 w-4 shrink-0" /> Decline
                      </Button>
                    </div>
                  </div>

                  <ReplyBox
                    onSend={(message) => sendReply(lead.id, message)}
                    placeholder={`Reply to ${lead.fullName} about ${lead.reference} — sent to ${lead.email}`}
                  />
                  <p className="text-xs text-slate">
                    Sending a reply automatically moves a <strong>New</strong> lead to{" "}
                    <strong>Contacted</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
