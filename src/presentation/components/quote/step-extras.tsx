import type { FieldErrors, UseFormRegister, UseFormWatch } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { PACKING_OPTIONS } from "@/domain/entities/quote-request";
import {
  TextField,
  TextAreaField,
  ToggleField,
  RadioCardGroup,
} from "@/presentation/components/ui/form-fields";

const packingOptionLabels: Record<(typeof PACKING_OPTIONS)[number], { label: string; description: string }> = {
  NONE: { label: "I'll pack myself", description: "No packing help needed" },
  MATERIALS_ONLY: { label: "Materials only", description: "Drop off boxes, tape & wrap" },
  FULL_PACK: { label: "Full pack for me", description: "Priced per box" },
};

const packingOptions = PACKING_OPTIONS.map((value) => ({ value, ...packingOptionLabels[value] }));

interface StepExtrasProps {
  register: UseFormRegister<QuoteFormValues>;
  watch: UseFormWatch<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
}

export function StepExtras({ register, watch, errors }: StepExtrasProps) {
  const needsStorage = watch("needsStorage");
  const needsInsuranceCover = watch("needsInsuranceCover");

  return (
    <div className="flex flex-col gap-5">
      <RadioCardGroup
        legend="Packing help"
        name="packingOption"
        options={packingOptions}
        register={register}
        columns={3}
      />

      <div className="flex flex-col gap-3">
        <ToggleField
          label="Storage"
          description="Short or long-term, priced per week"
          {...register("needsStorage")}
        />
        {needsStorage && (
          <div className="ml-4 max-w-xs border-l-2 border-route/30 pl-4">
            <TextField
              label="How many weeks?"
              type="number"
              min={1}
              {...register("storageWeeks", { valueAsNumber: true })}
            />
          </div>
        )}

        <ToggleField
          label="Enhanced goods-in-transit cover"
          description="Extra protection beyond our standard cover"
          {...register("needsInsuranceCover")}
        />
        {needsInsuranceCover && (
          <div className="ml-4 max-w-md border-l-2 border-route/30 pl-4">
            <TextAreaField
              label="Any high-value items to declare? (optional)"
              placeholder="e.g. antique clock ~£800, jewellery box"
              {...register("highValueItemsNote")}
              error={errors.highValueItemsNote?.message}
            />
          </div>
        )}

        <ToggleField
          label="End-of-tenancy cleaning add-on"
          description="Partner cleaning service for the property you're leaving"
          {...register("needsCleaning")}
        />
        <ToggleField
          label="Unwanted item / rubbish removal"
          description="Take away anything you're not keeping"
          {...register("needsRubbishRemoval")}
        />
      </div>
    </div>
  );
}
