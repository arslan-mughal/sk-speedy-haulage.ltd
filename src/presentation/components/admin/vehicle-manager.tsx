"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { vehicleFormSchema } from "@/application/dto/vehicle-schema";
import type { z } from "zod";
import type { VehicleRecord } from "@/domain/entities/vehicle";
import { TextField, ToggleField } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";
import { Badge } from "@/presentation/components/ui/badge";

type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

export function VehicleManager({ initialVehicles }: { initialVehicles: VehicleRecord[] }) {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [busyId, setBusyId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: { active: true },
  });

  async function onSubmit(values: VehicleFormValues) {
    const res = await fetch("/api/admin/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      const record = await res.json();
      setVehicles((prev) => [record, ...prev]);
      reset({ name: "", registration: "", type: "", capacity: "", active: true, notes: "" });
    }
  }

  async function toggleActive(vehicle: VehicleRecord) {
    setBusyId(vehicle.id);
    const res = await fetch(`/api/admin/vehicles/${vehicle.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !vehicle.active }),
    });
    setBusyId(null);
    if (res.ok) {
      const updated = await res.json();
      setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/admin/vehicles/${id}`, { method: "DELETE" });
    setBusyId(null);
    if (res.ok) setVehicles((prev) => prev.filter((v) => v.id !== id));
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Add vehicle</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Name" placeholder="e.g. Luton Van 1" {...register("name")} error={errors.name?.message} />
          <TextField label="Registration" {...register("registration")} error={errors.registration?.message} />
          <TextField label="Type" placeholder="e.g. Luton van" {...register("type")} error={errors.type?.message} />
          <TextField label="Capacity" placeholder="e.g. 3 tonnes" {...register("capacity")} />
        </div>
        <ToggleField label="Active" {...register("active")} />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Plus className="h-4 w-4 shrink-0" />}
            Add vehicle
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-3">
        {vehicles.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
            No vehicles yet.
          </div>
        )}
        {vehicles.map((vehicle) => (
          <div key={vehicle.id} className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">{vehicle.name}</p>
              <p className="text-xs text-slate">{vehicle.type} · {vehicle.registration}{vehicle.capacity ? ` · ${vehicle.capacity}` : ""}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={vehicle.active ? "success" : "neutral"}>{vehicle.active ? "Active" : "Inactive"}</Badge>
              <button
                type="button"
                onClick={() => toggleActive(vehicle)}
                disabled={busyId === vehicle.id}
                className="text-xs font-medium text-route hover:underline"
              >
                {vehicle.active ? "Deactivate" : "Activate"}
              </button>
              <button type="button" onClick={() => remove(vehicle.id)} disabled={busyId === vehicle.id} aria-label="Delete vehicle">
                <Trash2 className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
