import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import type { FieldConfigRecord } from "@/domain/entities/field-config";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { TextField } from "@/presentation/components/ui/form-fields";
import { displayLabel } from "@/presentation/components/quote/field-config-utils";
import { CustomFieldsBlock } from "@/presentation/components/quote/custom-fields-block";

interface StepPersonalProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  /** Enabled fields for this step, already sorted by admin-set order — see /admin/quote-fields. */
  fields: FieldConfigRecord[];
  /** Admin-created fields for this step — see /admin/quote-fields. */
  customFields: CustomFieldRecord[];
}

function renderField(field: FieldConfigRecord, register: UseFormRegister<QuoteFormValues>, errors: FieldErrors<QuoteFormValues>) {
  switch (field.fieldKey) {
    case "fullName":
      return (
        <TextField
          key={field.fieldKey}
          label={displayLabel(field)}
          {...register("fullName")}
          error={errors.fullName?.message}
        />
      );
    case "email":
      return (
        <TextField
          key={field.fieldKey}
          label={displayLabel(field)}
          type="email"
          {...register("email")}
          error={errors.email?.message}
        />
      );
    case "phone":
      return (
        <TextField
          key={field.fieldKey}
          label={displayLabel(field)}
          type="tel"
          {...register("phone")}
          error={errors.phone?.message}
        />
      );
    default:
      return null;
  }
}

export function StepPersonal({ register, errors, fields, customFields }: StepPersonalProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => renderField(field, register, errors))}
        <CustomFieldsBlock fields={customFields} register={register} errors={errors} />
      </div>
    </div>
  );
}
