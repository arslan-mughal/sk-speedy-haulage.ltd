"use client";

import { useState } from "react";
import { ChevronDown, MapPin, Truck, Users } from "lucide-react";
import type {
  PackingOption,
  QuoteRequestRecord,
  QuoteStatus,
  TimeWindow,
} from "@/domain/entities/quote-request";
import { QUOTE_STATUSES } from "@/domain/entities/quote-request";
import { formatPriceRange, formatDateTime } from "@/lib/format";
import { StatusBadge, statusConfig } from "@/presentation/components/admin/status-badge";
import { cn } from "@/lib/utils";

const packingOptionLabels: Record<PackingOption, string> = {
  NONE: "packs own boxes",
  MATERIALS_ONLY: "materials delivered",
  FULL_PACK: "full pack requested",
};

const timeWindowLabels: Record<TimeWindow, string> = {
  MORNING: "Morning",
  AFTERNOON: "Afternoon",
  FLEXIBLE: "Flexible",
};

export function LeadsTable({ records }: { records: QuoteRequestRecord[] }) {
  const [leads, setLeads] = useState(records);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleStatusChange(id: string, status: QuoteStatus) {
    setUpdatingId(id);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    try {
      await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
    } finally {
      setUpdatingId(null);
    }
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
                <span className="hidden font-mono text-sm text-ink sm:inline">
                  {formatPriceRange(lead.estimatedPriceLowPence, lead.estimatedPriceHighPence)}
                </span>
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
                        <p className="font-medium text-ink">Pickup</p>
                        <p className="text-slate">{lead.pickup.address}</p>
                        <p className="text-xs text-slate">
                          Floor {lead.pickup.floor} ·{" "}
                          {lead.pickup.hasLift ? "Lift available" : "No lift"} ·{" "}
                          {lead.pickup.parkingAvailable
                            ? `${lead.pickup.parkingDistanceMeters}m from parking`
                            : "No parking"}
                          {lead.pickup.narrowAccess ? " · narrow access" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-dark" />
                      <div>
                        <p className="font-medium text-ink">Drop-off</p>
                        <p className="text-slate">{lead.drop.address}</p>
                        <p className="text-xs text-slate">
                          Floor {lead.drop.floor} ·{" "}
                          {lead.drop.hasLift ? "Lift available" : "No lift"} ·{" "}
                          {lead.drop.parkingAvailable
                            ? `${lead.drop.parkingDistanceMeters}m from parking`
                            : "No parking"}
                          {lead.drop.narrowAccess ? " · narrow access" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate">
                      <Truck className="h-4 w-4 text-route" />
                      {lead.vehicleRecommendation}
                      <span className="mx-1">·</span>
                      <Users className="h-4 w-4 text-route" />
                      {lead.crewSize}-person crew
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 text-sm">
                    <div>
                      <p className="font-medium text-ink">Contact</p>
                      <p className="text-slate">{lead.email}</p>
                      <p className="text-slate">{lead.phone}</p>
                    </div>
                    <div>
                      <p className="font-medium text-ink">Inventory</p>
                      <p className="text-slate">
                        {lead.propertySize.replace(/_/g, " ").toLowerCase()} ·{" "}
                        {lead.boxCount} boxes
                        {lead.needsDisassembly ? " · disassembly needed" : ""}
                        {lead.hasPets ? " · pets on site" : ""}
                      </p>
                      {lead.largeItems && <p className="text-xs text-slate">{lead.largeItems}</p>}
                    </div>
                    <div>
                      <p className="font-medium text-ink">Extras</p>
                      <p className="text-slate">
                        {packingOptionLabels[lead.packingOption]}
                        {lead.needsStorage ? ` · storage (${lead.storageWeeks}w)` : ""}
                        {lead.needsInsuranceCover ? " · enhanced cover" : ""}
                        {lead.needsCleaning ? " · cleaning add-on" : ""}
                        {lead.needsRubbishRemoval ? " · rubbish removal" : ""}
                      </p>
                      {lead.highValueItemsNote && (
                        <p className="text-xs text-slate">High value: {lead.highValueItemsNote}</p>
                      )}
                    </div>
                    <div className="text-xs text-slate">
                      Preferred time: {timeWindowLabels[lead.preferredTimeWindow]}
                      {lead.flexibleDate ? " · flexible date" : ""}
                    </div>
                    {lead.notes && (
                      <div>
                        <p className="font-medium text-ink">Notes</p>
                        <p className="text-slate">{lead.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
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
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
