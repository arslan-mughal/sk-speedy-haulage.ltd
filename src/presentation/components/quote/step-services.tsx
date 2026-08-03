import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { ToggleField, TextAreaField } from "@/presentation/components/ui/form-fields";

interface StepServicesProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  needsDisassembly: boolean;
}

export function StepServices({ register, errors, needsDisassembly }: StepServicesProps) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-6">
      <ToggleField
        label="Assembly / disassembly required?"
        description="Beds, wardrobes, flat-pack furniture, etc."
        {...register("needsDisassembly")}
      />

      {needsDisassembly && (
        <TextAreaField
          label="Which items need assembly or disassembly?"
          placeholder="e.g. double bed, wardrobe x2, flat-pack desk"
          {...register("itemsForAssembly")}
          error={errors.itemsForAssembly?.message}
        />
      )}

      <TextAreaField
        label="List of all items / full inventory"
        placeholder="List everything that needs moving, room by room if helpful"
        rows={6}
        {...register("inventoryItems")}
        error={errors.inventoryItems?.message}
      />
    </div>
  );
}
