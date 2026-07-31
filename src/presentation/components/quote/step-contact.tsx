import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { TextField, TextAreaField } from "@/presentation/components/ui/form-fields";
import { StatTag } from "@/presentation/components/ui/stat-tag";

interface QuoteSummaryValues {
  pickup?: { postcode?: string };
  drop?: { postcode?: string };
  distanceMiles?: number;
  boxCount?: number;
  needsDisassembly?: boolean;
  flexibleDate?: boolean;
}

interface StepContactProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  values: QuoteSummaryValues;
}

export function StepContact({ register, errors, values }: StepContactProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
        <TextField
          label="Full name"
          {...register("fullName")}
          error={errors.fullName?.message}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Email"
            type="email"
            {...register("email")}
            error={errors.email?.message}
          />
          <TextField
            label="Phone"
            type="tel"
            {...register("phone")}
            error={errors.phone?.message}
          />
        </div>
        <TextAreaField
          label="Anything else we should know? (optional)"
          placeholder="Access restrictions, timing preferences, anything unusual"
          {...register("notes")}
          error={errors.notes?.message}
        />
      </div>

      <div className="rounded-2xl border border-ink/10 bg-cargo-dim/50 p-6">
        <span className="label-eyebrow text-xs text-route">Your move, at a glance</span>
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          <StatTag label="From" value={values.pickup?.postcode || "—"} />
          <StatTag label="To" value={values.drop?.postcode || "—"} />
          <StatTag label="Distance" value={`${values.distanceMiles || 0} mi`} />
          <StatTag label="Boxes" value={String(values.boxCount || 0)} />
          <StatTag
            label="Disassembly"
            value={values.needsDisassembly ? "Yes" : "No"}
          />
          <StatTag label="Flexible date" value={values.flexibleDate ? "Yes" : "No"} />
        </div>
      </div>
    </div>
  );
}
