import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import type { FieldConfigRecord } from "@/domain/entities/field-config";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { displayLabel } from "@/presentation/components/quote/field-config-utils";
import { CustomFieldsBlock } from "@/presentation/components/quote/custom-fields-block";
import {
  TextField,
  SelectField,
  ToggleField,
  ConditionalPanel,
} from "@/presentation/components/ui/form-fields";

const floorOptions = [
  { value: "0", label: "Ground floor" },
  { value: "1", label: "1st floor" },
  { value: "2", label: "2nd floor" },
  { value: "3", label: "3rd floor" },
  { value: "4", label: "4th floor" },
  { value: "5", label: "5th floor" },
  { value: "6", label: "6th floor or higher" },
];

interface LocationStepFieldsProps {
  prefix: "pickup" | "drop";
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  control: Control<QuoteFormValues>;
  /** Enabled fields for this step, already sorted by admin-set order — see /admin/quote-fields. */
  fields: FieldConfigRecord[];
  /** Admin-created fields for this step — see /admin/quote-fields. */
  customFields: CustomFieldRecord[];
}

export function LocationStepFields({ prefix, register, errors, control, fields, customFields }: LocationStepFieldsProps) {
  // Lift only matters once the property isn't on the ground floor.
  const floor = useWatch({ control, name: `${prefix}.floor` });
  const showLift = typeof floor === "number" && floor > 0;

  // Distance-to-parking only matters once the customer says parking exists.
  const parkingAvailable = useWatch({ control, name: `${prefix}.parkingAvailable` });

  const fieldErrors = errors[prefix];

  // approxDistanceMiles is catalogued under "delivery" but rendered as its
  // own block after the address panel (it's shared context between both
  // addresses, not a property of one address) — everything else here
  // belongs inside the panel, in admin-set order.
  const addressFields = fields.filter((f) => f.fieldKey !== "approxDistanceMiles");
  const distanceField = fields.find((f) => f.fieldKey === "approxDistanceMiles");

  function renderField(field: FieldConfigRecord) {
    switch (field.fieldKey) {
      case `${prefix}.address`:
        return (
          <TextField
            key={field.fieldKey}
            label={displayLabel(field)}
            placeholder="12 Example Street, Birmingham"
            {...register(`${prefix}.address`)}
            error={fieldErrors?.address?.message}
          />
        );
      case `${prefix}.postcode`:
        return (
          <TextField
            key={field.fieldKey}
            label={displayLabel(field)}
            placeholder="B1 1AA"
            {...register(`${prefix}.postcode`)}
            error={fieldErrors?.postcode?.message}
          />
        );
      case `${prefix}.floor`:
        return (
          <SelectField
            key={field.fieldKey}
            label={displayLabel(field)}
            options={floorOptions}
            {...register(`${prefix}.floor`, { valueAsNumber: true })}
            error={fieldErrors?.floor?.message}
          />
        );
      case `${prefix}.hasLift`:
        return showLift ? (
          <ConditionalPanel key={field.fieldKey}>
            <ToggleField
              label={field.label}
              description="Helps us plan crew and equipment"
              {...register(`${prefix}.hasLift`)}
            />
          </ConditionalPanel>
        ) : null;
      case `${prefix}.parkingAvailable`:
        return (
          <ToggleField
            key={field.fieldKey}
            label={field.label}
            description="On-street, driveway, or allocated bay"
            {...register(`${prefix}.parkingAvailable`)}
          />
        );
      case `${prefix}.parkingDistanceMeters`:
        return parkingAvailable ? (
          <ConditionalPanel key={field.fieldKey}>
            <TextField
              label={displayLabel(field)}
              type="number"
              min={0}
              {...register(`${prefix}.parkingDistanceMeters`, { valueAsNumber: true })}
              error={fieldErrors?.parkingDistanceMeters?.message}
            />
          </ConditionalPanel>
        ) : null;
      default:
        return null;
    }
  }

  // address/postcode share a row; floor gets its own — but only when both
  // are actually visible, otherwise a single field would look stranded in
  // a half-empty grid.
  const addressField = addressFields.find((f) => f.fieldKey === `${prefix}.address`);
  const postcodeField = addressFields.find((f) => f.fieldKey === `${prefix}.postcode`);
  const floorField = addressFields.find((f) => f.fieldKey === `${prefix}.floor`);
  const restFields = addressFields.filter(
    (f) => ![`${prefix}.address`, `${prefix}.postcode`, `${prefix}.floor`].includes(f.fieldKey)
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
        {addressField && renderField(addressField)}
        {(postcodeField || floorField) && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {postcodeField && renderField(postcodeField)}
            {floorField && renderField(floorField)}
          </div>
        )}
        {restFields.map((field) => renderField(field))}
        <CustomFieldsBlock fields={customFields} register={register} errors={errors} />
      </div>

      {distanceField && (
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <TextField
            label={displayLabel(distanceField)}
            type="number"
            min={0}
            {...register("approxDistanceMiles", { valueAsNumber: true })}
            error={errors.approxDistanceMiles?.message}
          />
        </div>
      )}
    </div>
  );
}
