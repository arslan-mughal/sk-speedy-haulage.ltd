import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { PROPERTY_SIZES } from "@/domain/entities/quote-request";
import {
  TextField,
  SelectField,
  ToggleField,
  TextAreaField,
} from "@/presentation/components/ui/form-fields";

const propertySizeLabels: Record<(typeof PROPERTY_SIZES)[number], string> = {
  STUDIO: "Studio",
  ONE_BED: "1 bedroom",
  TWO_BED: "2 bedroom",
  THREE_BED: "3 bedroom",
  FOUR_PLUS_BED: "4+ bedroom",
  OFFICE_SMALL: "Small office (up to 10 desks)",
  OFFICE_LARGE: "Large office (10+ desks)",
};

const propertySizeOptions = PROPERTY_SIZES.map((value) => ({
  value,
  label: propertySizeLabels[value],
}));

interface StepInventoryProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
}

export function StepInventory({ register, errors }: StepInventoryProps) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-6">
      <SelectField
        label="Property size"
        options={propertySizeOptions}
        {...register("propertySize")}
        error={errors.propertySize?.message}
      />

      <TextField
        label="Roughly how many boxes?"
        type="number"
        min={0}
        hint="Include boxes you'll pack yourself — a rough count is fine"
        {...register("boxCount", { valueAsNumber: true })}
        error={errors.boxCount?.message}
      />

      <ToggleField
        label="Any furniture disassembly needed?"
        description="Beds, wardrobes, flat-pack furniture, etc."
        {...register("needsDisassembly")}
      />

      <ToggleField
        label="Pets in the property"
        description="Helps the crew plan around them on the day"
        {...register("hasPets")}
      />

      <TextAreaField
        label="Large or awkward items (optional)"
        placeholder="e.g. piano, 3-seater sofa, wardrobe x2, fridge-freezer"
        {...register("largeItems")}
        error={errors.largeItems?.message}
      />
    </div>
  );
}
