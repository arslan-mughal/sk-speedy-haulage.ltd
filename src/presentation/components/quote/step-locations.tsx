import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import { PROPERTY_TYPES } from "@/domain/entities/quote-request";
import { TextField, SelectField, ToggleField } from "@/presentation/components/ui/form-fields";

const propertyTypeOptions = PROPERTY_TYPES.map((value) => ({
  value,
  label: value.charAt(0) + value.slice(1).toLowerCase().replace("_", " "),
}));

interface LocationGroupProps {
  title: string;
  prefix: "pickup" | "drop";
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
}

function LocationGroup({ title, prefix, register, errors }: LocationGroupProps) {
  const fieldErrors = errors[prefix];

  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
      <legend className="label-eyebrow px-1 text-xs text-route">{title}</legend>

      <TextField
        label="Full address"
        placeholder="12 Example Street, Birmingham"
        {...register(`${prefix}.address`)}
        error={fieldErrors?.address?.message}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Postcode"
          placeholder="B1 1AA"
          {...register(`${prefix}.postcode`)}
          error={fieldErrors?.postcode?.message}
        />
        <SelectField
          label="Property type"
          options={propertyTypeOptions}
          {...register(`${prefix}.propertyType`)}
          error={fieldErrors?.propertyType?.message}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Floor"
          type="number"
          min={0}
          hint="0 = ground floor"
          {...register(`${prefix}.floor`, { valueAsNumber: true })}
          error={fieldErrors?.floor?.message}
        />
        <TextField
          label="Distance from parking to door (m)"
          type="number"
          min={0}
          {...register(`${prefix}.parkingDistanceMeters`, { valueAsNumber: true })}
          error={fieldErrors?.parkingDistanceMeters?.message}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ToggleField
          label="Lift available"
          description="Skip if ground floor"
          {...register(`${prefix}.hasLift`)}
        />
        <ToggleField
          label="Parking available"
          description="At or near the property"
          {...register(`${prefix}.parkingAvailable`)}
        />
        <ToggleField
          label="Narrow street or restricted access"
          description="Tight turns, weight limits, or resident-permit-only roads"
          className="sm:col-span-2"
          {...register(`${prefix}.narrowAccess`)}
        />
      </div>
    </fieldset>
  );
}

interface StepLocationsProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
}

export function StepLocations({ register, errors }: StepLocationsProps) {
  return (
    <div className="flex flex-col gap-6">
      <LocationGroup title="Pickup address" prefix="pickup" register={register} errors={errors} />
      <LocationGroup title="Drop-off address" prefix="drop" register={register} errors={errors} />

      <TextField
        label="Approximate distance between addresses (miles)"
        type="number"
        min={0}
        step="0.1"
        hint="A rough estimate is fine — we'll confirm exact mileage before booking"
        {...register("distanceMiles", { valueAsNumber: true })}
        error={errors.distanceMiles?.message}
      />
    </div>
  );
}
