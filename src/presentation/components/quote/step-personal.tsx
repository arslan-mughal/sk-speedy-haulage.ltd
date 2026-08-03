import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { TextField } from "@/presentation/components/ui/form-fields";

interface StepPersonalProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
}

export function StepPersonal({ register, errors }: StepPersonalProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
      <TextField
        label="Full name"
        {...register("fullName")}
        error={errors.fullName?.message}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Email address"
          type="email"
          {...register("email")}
          error={errors.email?.message}
        />
        <TextField
          label="Phone number"
          type="tel"
          {...register("phone")}
          error={errors.phone?.message}
        />
      </div>
    </div>
  );
}
