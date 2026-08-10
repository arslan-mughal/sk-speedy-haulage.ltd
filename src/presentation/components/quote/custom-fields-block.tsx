import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { TextField, TextAreaField, SelectField, ToggleField } from "@/presentation/components/ui/form-fields";

interface CustomFieldsBlockProps {
  /** Enabled custom fields for the current step, in admin sort order — see /admin/quote-fields. */
  fields: CustomFieldRecord[];
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
}

/**
 * Renders whatever admin-created fields exist for the current step. Each
 * field's key is only known at runtime (it's invented by the admin), so
 * every register() path below is a dynamic `customFields.<key>` cast — the
 * same pattern the room-by-room inventory checklist uses for its dynamic
 * item keys (see QuantityRow in step-inventory.tsx).
 */
export function CustomFieldsBlock({ fields, register, errors }: CustomFieldsBlockProps) {
  if (fields.length === 0) return null;

  const customFieldErrors = errors.customFields as
    | Record<string, { message?: string } | undefined>
    | undefined;

  return (
    <>
      {fields.map((field) => {
        const name = `customFields.${field.key}`;
        const label = field.required ? field.label : `${field.label} (optional)`;
        const error = customFieldErrors?.[field.key]?.message;

        switch (field.type) {
          case "text":
            return <TextField key={field.id} label={label} error={error} {...register(name as never)} />;
          case "number":
            return (
              <TextField
                key={field.id}
                type="number"
                label={label}
                error={error}
                {...register(name as never, { valueAsNumber: true })}
              />
            );
          case "textarea":
            return <TextAreaField key={field.id} label={label} error={error} {...register(name as never)} />;
          case "toggle":
            return <ToggleField key={field.id} label={field.label} {...register(name as never)} />;
          case "select":
            return (
              <SelectField
                key={field.id}
                label={label}
                error={error}
                options={(field.options ?? []).map((choice) => ({ value: choice, label: choice }))}
                {...register(name as never)}
              />
            );
          default:
            return null;
        }
      })}
    </>
  );
}
