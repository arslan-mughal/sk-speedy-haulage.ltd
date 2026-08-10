"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { jobSheetFormSchema } from "@/application/dto/job-sheet-schema";
import type { z } from "zod";
import { PROPERTY_TYPES } from "@/domain/entities/quote-request";
import {
  TextField,
  SelectField,
  TextAreaField,
  ToggleField,
} from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";

type JobSheetFormValues = z.infer<typeof jobSheetFormSchema>;

const propertyTypeOptions = PROPERTY_TYPES.map((t) => ({
  value: t,
  label: t.charAt(0) + t.slice(1).toLowerCase(),
}));

export function JobSheetForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<JobSheetFormValues>({
    resolver: zodResolver(jobSheetFormSchema),
    defaultValues: {
      propertyType: "HOUSE",
      pickup: { floor: 0, hasLift: false, parkingAvailable: true },
      drop: { floor: 0, hasLift: false, parkingAvailable: true },
      needsDisassembly: false,
      packingService: false,
      hasFragileItems: false,
    },
  });

  const needsDisassembly = watch("needsDisassembly");
  const packingService = watch("packingService");
  const hasFragileItems = watch("hasFragileItems");
  const pickupParking = watch("pickup.parkingAvailable");
  const dropParking = watch("drop.parkingAvailable");

  async function onSubmit(values: JobSheetFormValues) {
    setSubmitError(null);
    const res = await fetch("/api/admin/job-sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      setSubmitError("Failed to create job sheet — check the form and try again.");
      return;
    }
    const record = await res.json();
    router.push(`/admin/job-sheets/${record.id}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Customer</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Full name" {...register("customerName")} error={errors.customerName?.message} />
          <TextField label="Phone" {...register("customerPhone")} error={errors.customerPhone?.message} />
          <TextField label="Email" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
          <SelectField
            label="Property type"
            options={propertyTypeOptions}
            {...register("propertyType")}
            error={errors.propertyType?.message}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Schedule</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField label="Move date" type="date" {...register("moveDate")} />
          <TextField label="Scheduled start" type="datetime-local" {...register("scheduledStart")} />
          <TextField label="Scheduled end" type="datetime-local" {...register("scheduledEnd")} />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Collection address</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Address" {...register("pickup.address")} error={errors.pickup?.address?.message} />
          <TextField label="Postcode" {...register("pickup.postcode")} error={errors.pickup?.postcode?.message} />
          <TextField
            label="Floor"
            type="number"
            {...register("pickup.floor", { valueAsNumber: true })}
            error={errors.pickup?.floor?.message}
          />
          <ToggleField label="Lift available" {...register("pickup.hasLift")} />
          <ToggleField label="Parking available" {...register("pickup.parkingAvailable")} />
          {pickupParking && (
            <TextField
              label="Parking distance (m)"
              type="number"
              {...register("pickup.parkingDistanceMeters", { valueAsNumber: true })}
            />
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Delivery address</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Address" {...register("drop.address")} error={errors.drop?.address?.message} />
          <TextField label="Postcode" {...register("drop.postcode")} error={errors.drop?.postcode?.message} />
          <TextField
            label="Floor"
            type="number"
            {...register("drop.floor", { valueAsNumber: true })}
            error={errors.drop?.floor?.message}
          />
          <ToggleField label="Lift available" {...register("drop.hasLift")} />
          <ToggleField label="Parking available" {...register("drop.parkingAvailable")} />
          {dropParking && (
            <TextField
              label="Parking distance (m)"
              type="number"
              {...register("drop.parkingDistanceMeters", { valueAsNumber: true })}
            />
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Services</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Approx. distance (miles)" type="number" {...register("approxDistanceMiles", { valueAsNumber: true })} />
          <TextField label="Approx. boxes" {...register("boxesEstimate")} />
        </div>
        <ToggleField label="Disassembly / assembly needed" {...register("needsDisassembly")} />
        {needsDisassembly && <TextAreaField label="Items for assembly" {...register("itemsForAssembly")} />}
        <ToggleField label="Packing service" {...register("packingService")} />
        {packingService && <TextField label="Packing type" {...register("packingTypeLabel")} />}
        <ToggleField label="Fragile / high-value items" {...register("hasFragileItems")} />
        {hasFragileItems && <TextAreaField label="Fragile item details" {...register("fragileDetails")} />}
        <TextAreaField label="Internal notes (office only)" {...register("internalNotes")} />
      </section>

      {submitError && <p className="text-sm font-medium text-danger">{submitError}</p>}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
          Create job sheet
        </Button>
      </div>
    </form>
  );
}
