"use client";

import { useState } from "react";
import { UserPlus, Truck, X } from "lucide-react";
import type { JobSheetRecord, JobCrewRole } from "@/domain/entities/job-sheet";
import { JOB_CREW_ROLES } from "@/domain/entities/job-sheet";
import type { CrewRecord } from "@/domain/entities/crew";
import type { VehicleRecord } from "@/domain/entities/vehicle";
import { Button } from "@/presentation/components/ui/button";

export function JobSheetCrewVehiclePanel({
  job,
  crewOptions,
  vehicleOptions,
  onChange,
}: {
  job: JobSheetRecord;
  crewOptions: CrewRecord[];
  vehicleOptions: VehicleRecord[];
  onChange: (job: JobSheetRecord) => void;
}) {
  const [selectedCrewId, setSelectedCrewId] = useState("");
  const [selectedRole, setSelectedRole] = useState<JobCrewRole>("PORTER");
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [busy, setBusy] = useState(false);

  const availableCrew = crewOptions.filter((c) => c.active && !job.crew.some((a) => a.crewId === c.id));
  const availableVehicles = vehicleOptions.filter((v) => v.active && !job.vehicles.some((a) => a.vehicleId === v.id));

  async function assignCrew() {
    if (!selectedCrewId) return;
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/crew`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ crewId: selectedCrewId, role: selectedRole }),
    });
    setBusy(false);
    if (res.ok) {
      onChange(await res.json());
      setSelectedCrewId("");
    }
  }

  async function unassignCrew(crewId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/crew?crewId=${crewId}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  async function assignVehicle() {
    if (!selectedVehicleId) return;
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/vehicles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicleId: selectedVehicleId }),
    });
    setBusy(false);
    if (res.ok) {
      onChange(await res.json());
      setSelectedVehicleId("");
    }
  }

  async function unassignVehicle(vehicleId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/vehicles?vehicleId=${vehicleId}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-5">
        <h3 className="font-display text-base font-bold text-ink">Crew</h3>
        <div className="flex flex-col gap-2">
          {job.crew.length === 0 && <p className="text-sm text-slate">No crew assigned yet.</p>}
          {job.crew.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm">
              <div>
                <p className="font-medium text-ink">{c.name}</p>
                <p className="text-xs text-slate">{c.role} · {c.phone}</p>
              </div>
              <button type="button" onClick={() => unassignCrew(c.crewId)} disabled={busy} aria-label="Remove crew member">
                <X className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
          <select
            value={selectedCrewId}
            onChange={(e) => setSelectedCrewId(e.target.value)}
            className="h-9 flex-1 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
          >
            <option value="">Select crew member…</option>
            {availableCrew.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — {c.title}</option>
            ))}
          </select>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as JobCrewRole)}
            className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
          >
            {JOB_CREW_ROLES.map((r) => (
              <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>
            ))}
          </select>
          <Button type="button" size="sm" onClick={assignCrew} disabled={busy || !selectedCrewId}>
            <UserPlus className="h-4 w-4 shrink-0" /> Assign
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-5">
        <h3 className="font-display text-base font-bold text-ink">Vehicle</h3>
        <div className="flex flex-col gap-2">
          {job.vehicles.length === 0 && <p className="text-sm text-slate">No vehicle assigned yet.</p>}
          {job.vehicles.map((v) => (
            <div key={v.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm">
              <div>
                <p className="font-medium text-ink">{v.name}</p>
                <p className="text-xs text-slate">{v.type} · {v.registration}</p>
              </div>
              <button type="button" onClick={() => unassignVehicle(v.vehicleId)} disabled={busy} aria-label="Remove vehicle">
                <X className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
          <select
            value={selectedVehicleId}
            onChange={(e) => setSelectedVehicleId(e.target.value)}
            className="h-9 flex-1 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
          >
            <option value="">Select vehicle…</option>
            {availableVehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.name} — {v.registration}</option>
            ))}
          </select>
          <Button type="button" size="sm" onClick={assignVehicle} disabled={busy || !selectedVehicleId}>
            <Truck className="h-4 w-4 shrink-0" /> Assign
          </Button>
        </div>
      </div>
    </div>
  );
}
