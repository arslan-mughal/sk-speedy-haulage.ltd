"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { crewFormSchema } from "@/application/dto/crew-schema";
import type { z } from "zod";
import type { CrewRecord } from "@/domain/entities/crew";
import { TextField, ToggleField } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";
import { Badge } from "@/presentation/components/ui/badge";

type CrewFormValues = z.infer<typeof crewFormSchema>;

export function CrewManager({ initialCrew }: { initialCrew: CrewRecord[] }) {
  const [crew, setCrew] = useState(initialCrew);
  const [busyId, setBusyId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CrewFormValues>({
    resolver: zodResolver(crewFormSchema),
    defaultValues: { active: true },
  });

  async function onSubmit(values: CrewFormValues) {
    const res = await fetch("/api/admin/crew", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      const record = await res.json();
      setCrew((prev) => [record, ...prev]);
      reset({ name: "", phone: "", email: "", title: "", active: true, notes: "" });
    }
  }

  async function toggleActive(member: CrewRecord) {
    setBusyId(member.id);
    const res = await fetch(`/api/admin/crew/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !member.active }),
    });
    setBusyId(null);
    if (res.ok) {
      const updated = await res.json();
      setCrew((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/admin/crew/${id}`, { method: "DELETE" });
    setBusyId(null);
    if (res.ok) setCrew((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Add crew member</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Name" {...register("name")} error={errors.name?.message} />
          <TextField label="Job title" placeholder="e.g. Removals Porter" {...register("title")} error={errors.title?.message} />
          <TextField label="Phone" {...register("phone")} error={errors.phone?.message} />
          <TextField label="Email" type="email" {...register("email")} error={errors.email?.message} />
        </div>
        <ToggleField label="Active" {...register("active")} />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Plus className="h-4 w-4 shrink-0" />}
            Add crew member
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-3">
        {crew.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
            No crew members yet.
          </div>
        )}
        {crew.map((member) => (
          <div key={member.id} className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">{member.name}</p>
              <p className="text-xs text-slate">{member.title} · {member.phone}{member.email ? ` · ${member.email}` : ""}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={member.active ? "success" : "neutral"}>{member.active ? "Active" : "Inactive"}</Badge>
              <button
                type="button"
                onClick={() => toggleActive(member)}
                disabled={busyId === member.id}
                className="text-xs font-medium text-route hover:underline"
              >
                {member.active ? "Deactivate" : "Activate"}
              </button>
              <button type="button" onClick={() => remove(member.id)} disabled={busyId === member.id} aria-label="Delete crew member">
                <Trash2 className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
