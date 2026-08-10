"use client";

import Link from "next/link";
import { MapPin, Calendar, Users } from "lucide-react";
import type { JobSheetRecord } from "@/domain/entities/job-sheet";
import { formatDate, formatDateTime } from "@/lib/format";
import { JobStatusBadge } from "@/presentation/components/admin/job-status-badge";

export function JobSheetsTable({ records }: { records: JobSheetRecord[] }) {
  if (records.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
        No job sheets yet — convert a booked lead or create one from scratch.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {records.map((job) => (
        <Link
          key={job.id}
          href={`/admin/job-sheets/${job.id}`}
          className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-4 transition-colors hover:border-ink/20 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {job.customerName}{" "}
              <span className="font-mono text-xs font-normal text-slate">{job.jobNumber}</span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {job.pickup.postcode} → {job.drop.postcode}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-xs text-slate">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              {job.scheduledStart ? formatDateTime(job.scheduledStart) : job.moveDate ? formatDate(job.moveDate) : "Unscheduled"}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0" />
              {job.crew.length}
            </span>
            <JobStatusBadge status={job.status} />
          </div>
        </Link>
      ))}
    </div>
  );
}
