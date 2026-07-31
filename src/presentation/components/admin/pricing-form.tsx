"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import {
  pricingFormSchema,
  type PricingFormValues,
} from "@/application/dto/pricing-schema";
import type { PricingRates } from "@/domain/pricing/pricing-rates";
import { PROPERTY_SIZES, type PropertySize } from "@/domain/entities/quote-request";
import { TextField, ToggleField } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";

const sizeLabels: Record<PropertySize, string> = {
  STUDIO: "Studio",
  ONE_BED: "1 bed",
  TWO_BED: "2 bed",
  THREE_BED: "3 bed",
  FOUR_PLUS_BED: "4+ bed",
  OFFICE_SMALL: "Small office",
  OFFICE_LARGE: "Large office",
};

function penceToPounds(pence: number): number {
  return Math.round(pence) / 100;
}

function poundsToPence(pounds: number): number {
  return Math.round(pounds * 100);
}

function sizeRecordPenceToPounds(
  record: Record<PropertySize, number>
): Record<PropertySize, number> {
  const result = {} as Record<PropertySize, number>;
  for (const size of PROPERTY_SIZES) result[size] = penceToPounds(record[size]);
  return result;
}

function sizeRecordPoundsToPence(
  record: Record<PropertySize, number>
): Record<PropertySize, number> {
  const result = {} as Record<PropertySize, number>;
  for (const size of PROPERTY_SIZES) result[size] = poundsToPence(record[size]);
  return result;
}

function ratesToFormValues(rates: PricingRates): PricingFormValues {
  return {
    baseCalloutFeePounds: sizeRecordPenceToPounds(rates.baseCalloutFeePence),
    includedBoxes: rates.includedBoxes,

    freeMiles: rates.freeMiles,
    perExtraMilePounds: penceToPounds(rates.pencePerExtraMile),
    longHaulThresholdMiles: rates.longHaulThresholdMiles,
    longHaulSurchargePounds: penceToPounds(rates.longHaulSurchargePence),

    perExtraBoxPounds: penceToPounds(rates.pencePerExtraBox),
    perFloorNoLiftPounds: penceToPounds(rates.pencePerFloorNoLift),
    perFloorWithLiftPounds: penceToPounds(rates.pencePerFloorWithLift),
    maxChargedFloors: rates.maxChargedFloors,

    noParkingSurchargePounds: penceToPounds(rates.noParkingSurchargePence),
    freeParkingDistanceMeters: rates.freeParkingDistanceMeters,
    perExtraParkingMeterPounds: penceToPounds(rates.pencePerExtraParkingMeter),
    maxParkingDistanceSurchargePounds: penceToPounds(rates.maxParkingDistanceSurchargePence),
    narrowAccessSurchargePounds: penceToPounds(rates.narrowAccessSurchargePence),

    disassemblyFeePounds: penceToPounds(rates.disassemblyFeePence),
    perBoxPackedPounds: penceToPounds(rates.pencePerBoxPacked),
    materialsOnlyFeePounds: penceToPounds(rates.materialsOnlyFeePence),
    storagePerWeekPounds: penceToPounds(rates.penceStoragePerWeek),
    insuranceUpgradeFeePounds: penceToPounds(rates.insuranceUpgradeFeePence),
    cleaningAddonFeePounds: penceToPounds(rates.cleaningAddonFeePence),
    rubbishRemovalFeePounds: penceToPounds(rates.rubbishRemovalFeePence),

    baseCrewSize: rates.baseCrewSize,
    perExtraCrewMemberPounds: penceToPounds(rates.pencePerExtraCrewMember),
    maxCrewSize: rates.maxCrewSize,

    sizeVolumeUnits: rates.sizeVolumeUnits,
    largeVehicleSurchargePounds: penceToPounds(rates.largeVehicleSurchargePence),

    weekendMoveSurchargeRate: rates.weekendMoveSurchargeRate,
    flexibleDateDiscountRate: rates.flexibleDateDiscountRate,

    lowEstimatePercent: rates.lowEstimatePercent,
    highEstimatePercent: rates.highEstimatePercent,
    roundToNearestPounds: penceToPounds(rates.roundToNearestPence),

    vatEnabled: rates.vatEnabled,
    vatRatePercent: rates.vatRatePercent,
  };
}

function formValuesToRates(values: PricingFormValues): PricingRates {
  return {
    baseCalloutFeePence: sizeRecordPoundsToPence(values.baseCalloutFeePounds),
    includedBoxes: values.includedBoxes,

    freeMiles: values.freeMiles,
    pencePerExtraMile: poundsToPence(values.perExtraMilePounds),
    longHaulThresholdMiles: values.longHaulThresholdMiles,
    longHaulSurchargePence: poundsToPence(values.longHaulSurchargePounds),

    pencePerExtraBox: poundsToPence(values.perExtraBoxPounds),
    pencePerFloorNoLift: poundsToPence(values.perFloorNoLiftPounds),
    pencePerFloorWithLift: poundsToPence(values.perFloorWithLiftPounds),
    maxChargedFloors: values.maxChargedFloors,

    noParkingSurchargePence: poundsToPence(values.noParkingSurchargePounds),
    freeParkingDistanceMeters: values.freeParkingDistanceMeters,
    pencePerExtraParkingMeter: poundsToPence(values.perExtraParkingMeterPounds),
    maxParkingDistanceSurchargePence: poundsToPence(values.maxParkingDistanceSurchargePounds),
    narrowAccessSurchargePence: poundsToPence(values.narrowAccessSurchargePounds),

    disassemblyFeePence: poundsToPence(values.disassemblyFeePounds),
    pencePerBoxPacked: poundsToPence(values.perBoxPackedPounds),
    materialsOnlyFeePence: poundsToPence(values.materialsOnlyFeePounds),
    penceStoragePerWeek: poundsToPence(values.storagePerWeekPounds),
    insuranceUpgradeFeePence: poundsToPence(values.insuranceUpgradeFeePounds),
    cleaningAddonFeePence: poundsToPence(values.cleaningAddonFeePounds),
    rubbishRemovalFeePence: poundsToPence(values.rubbishRemovalFeePounds),

    baseCrewSize: values.baseCrewSize,
    pencePerExtraCrewMember: poundsToPence(values.perExtraCrewMemberPounds),
    maxCrewSize: values.maxCrewSize,

    sizeVolumeUnits: values.sizeVolumeUnits,
    largeVehicleSurchargePence: poundsToPence(values.largeVehicleSurchargePounds),

    weekendMoveSurchargeRate: values.weekendMoveSurchargeRate,
    flexibleDateDiscountRate: values.flexibleDateDiscountRate,

    lowEstimatePercent: values.lowEstimatePercent,
    highEstimatePercent: values.highEstimatePercent,
    roundToNearestPence: poundsToPence(values.roundToNearestPounds),

    vatEnabled: values.vatEnabled,
    vatRatePercent: values.vatRatePercent,
  };
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
      <h2 className="font-display text-sm font-bold uppercase tracking-wide text-route">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function PricingForm({ initialRates }: { initialRates: PricingRates }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PricingFormValues>({
    resolver: zodResolver(pricingFormSchema),
    defaultValues: ratesToFormValues(initialRates),
  });

  const vatEnabled = useWatch({ control, name: "vatEnabled" });

  async function onSubmit(values: PricingFormValues) {
    setStatus("saving");
    try {
      const res = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValuesToRates(values)),
      });
      if (!res.ok) throw new Error("Failed to save");
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
      <SectionCard title="VAT">
        <ToggleField
          label="Charge VAT"
          description="Turn off if the business isn't VAT registered"
          {...register("vatEnabled")}
        />
        {vatEnabled && (
          <div className="max-w-xs">
            <TextField
              label="VAT rate (%)"
              type="number"
              step="0.1"
              {...register("vatRatePercent", { valueAsNumber: true })}
              error={errors.vatRatePercent?.message}
            />
          </div>
        )}
      </SectionCard>

      <SectionCard title="Base callout fee by property size (£)">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          {PROPERTY_SIZES.map((size) => (
            <TextField
              key={size}
              label={sizeLabels[size]}
              type="number"
              step="0.01"
              {...register(`baseCalloutFeePounds.${size}`, { valueAsNumber: true })}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Boxes included free, by property size">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          {PROPERTY_SIZES.map((size) => (
            <TextField
              key={size}
              label={sizeLabels[size]}
              type="number"
              {...register(`includedBoxes.${size}`, { valueAsNumber: true })}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Distance">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="Free miles"
            type="number"
            {...register("freeMiles", { valueAsNumber: true })}
          />
          <TextField
            label="Per extra mile (£)"
            type="number"
            step="0.01"
            {...register("perExtraMilePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Long-haul threshold (mi)"
            type="number"
            {...register("longHaulThresholdMiles", { valueAsNumber: true })}
          />
          <TextField
            label="Long-haul surcharge (£)"
            type="number"
            step="0.01"
            {...register("longHaulSurchargePounds", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Boxes & floors">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="Per extra box (£)"
            type="number"
            step="0.01"
            {...register("perExtraBoxPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Per floor, no lift (£)"
            type="number"
            step="0.01"
            {...register("perFloorNoLiftPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Per floor, with lift (£)"
            type="number"
            step="0.01"
            {...register("perFloorWithLiftPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Max charged floors"
            type="number"
            {...register("maxChargedFloors", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Parking & access">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="No parking (£)"
            type="number"
            step="0.01"
            {...register("noParkingSurchargePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Free parking distance (m)"
            type="number"
            {...register("freeParkingDistanceMeters", { valueAsNumber: true })}
          />
          <TextField
            label="Per extra metre (£)"
            type="number"
            step="0.01"
            {...register("perExtraParkingMeterPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Max parking surcharge (£)"
            type="number"
            step="0.01"
            {...register("maxParkingDistanceSurchargePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Narrow access surcharge (£)"
            type="number"
            step="0.01"
            {...register("narrowAccessSurchargePounds", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Services & add-ons">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="Disassembly (£)"
            type="number"
            step="0.01"
            {...register("disassemblyFeePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Per box packed (£)"
            type="number"
            step="0.01"
            {...register("perBoxPackedPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Materials only (£)"
            type="number"
            step="0.01"
            {...register("materialsOnlyFeePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Storage, per week (£)"
            type="number"
            step="0.01"
            {...register("storagePerWeekPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Enhanced insurance (£)"
            type="number"
            step="0.01"
            {...register("insuranceUpgradeFeePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Cleaning add-on (£)"
            type="number"
            step="0.01"
            {...register("cleaningAddonFeePounds", { valueAsNumber: true })}
          />
          <TextField
            label="Rubbish removal (£)"
            type="number"
            step="0.01"
            {...register("rubbishRemovalFeePounds", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Crew">
        <p className="text-xs text-slate -mt-2">
          Base crew per property size, before disassembly, stairs, or narrow access add extra
          hands.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          {PROPERTY_SIZES.map((size) => (
            <TextField
              key={size}
              label={sizeLabels[size]}
              type="number"
              {...register(`baseCrewSize.${size}`, { valueAsNumber: true })}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="Per extra crew member (£)"
            type="number"
            step="0.01"
            {...register("perExtraCrewMemberPounds", { valueAsNumber: true })}
          />
          <TextField
            label="Max crew size"
            type="number"
            {...register("maxCrewSize", { valueAsNumber: true })}
            error={errors.maxCrewSize?.message}
          />
        </div>
      </SectionCard>

      <SectionCard title="Vehicle sizing">
        <p className="text-xs text-slate -mt-2">
          Relative volume estimate per property size — decides which van or lorry gets
          recommended. Not a price on its own; higher numbers push jobs into larger, more
          expensive vehicle tiers sooner.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          {PROPERTY_SIZES.map((size) => (
            <TextField
              key={size}
              label={sizeLabels[size]}
              type="number"
              {...register(`sizeVolumeUnits.${size}`, { valueAsNumber: true })}
            />
          ))}
        </div>
        <div className="max-w-xs">
          <TextField
            label="Large vehicle surcharge (£)"
            hint="Charged when the job needs a 7.5T lorry or multiple vans"
            type="number"
            step="0.01"
            {...register("largeVehicleSurchargePounds", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Discounts & surcharges (%)">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="Weekend move surcharge"
            type="number"
            step="0.1"
            {...register("weekendMoveSurchargeRate", { valueAsNumber: true })}
          />
          <TextField
            label="Flexible date discount"
            type="number"
            step="0.1"
            {...register("flexibleDateDiscountRate", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Estimate range">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          <TextField
            label="Low end (% of price)"
            type="number"
            {...register("lowEstimatePercent", { valueAsNumber: true })}
            error={errors.lowEstimatePercent?.message}
          />
          <TextField
            label="High end (% of price)"
            type="number"
            {...register("highEstimatePercent", { valueAsNumber: true })}
            error={errors.highEstimatePercent?.message}
          />
          <TextField
            label="Round to nearest (£)"
            type="number"
            step="0.01"
            {...register("roundToNearestPounds", { valueAsNumber: true })}
          />
        </div>
      </SectionCard>

      <div className="flex items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "saving"}>
          {status === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
          Save pricing
        </Button>
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-success">
            <CheckCircle2 className="h-4 w-4" /> Saved — takes effect on the next quote
          </span>
        )}
        {status === "error" && (
          <span className="text-sm font-medium text-danger">
            Something went wrong — please try again.
          </span>
        )}
      </div>
    </form>
  );
}
