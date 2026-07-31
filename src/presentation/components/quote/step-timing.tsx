import type { UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { TIME_WINDOWS } from "@/domain/entities/quote-request";
import { TextField, SelectField, ToggleField } from "@/presentation/components/ui/form-fields";

const timeWindowLabels: Record<(typeof TIME_WINDOWS)[number], string> = {
  MORNING: "Morning",
  AFTERNOON: "Afternoon",
  FLEXIBLE: "Either is fine",
};

const timeWindowOptions = TIME_WINDOWS.map((value) => ({
  value,
  label: timeWindowLabels[value],
}));

interface StepTimingProps {
  register: UseFormRegister<QuoteFormValues>;
}

export function StepTiming({ register }: StepTimingProps) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-6">
      <TextField
        label="Preferred moving date (optional)"
        type="date"
        hint="Weekend dates carry a small surcharge — weekdays are cheaper"
        {...register("moveDate")}
      />
      <SelectField
        label="Preferred time of day"
        options={timeWindowOptions}
        {...register("preferredTimeWindow")}
      />
      <ToggleField
        label="My date is flexible"
        description="Flexible dates help us fill gaps in the schedule — often a lower price"
        {...register("flexibleDate")}
      />
    </div>
  );
}
