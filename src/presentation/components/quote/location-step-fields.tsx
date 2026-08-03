import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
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
  /** Shows the shared "distance between addresses" field after this block — used on the Delivery step only, once both addresses are known. */
  showRouteDistance?: boolean;
}

export function LocationStepFields({
  prefix,
  register,
  errors,
  control,
  showRouteDistance,
}: LocationStepFieldsProps) {
  // Lift only matters once the property isn't on the ground floor.
  const floor = useWatch({ control, name: `${prefix}.floor` });
  const showLift = typeof floor === "number" && floor > 0;

  // Distance-to-parking only matters once the customer says parking exists.
  const parkingAvailable = useWatch({ control, name: `${prefix}.parkingAvailable` });

  const fieldErrors = errors[prefix];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
        <TextField
          label="Street address"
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
            label="Floor"
            options={floorOptions}
            {...register(`${prefix}.floor`, { valueAsNumber: true })}
            error={fieldErrors?.floor?.message}
          />
        </div>

        {showLift && (
          <ConditionalPanel>
            <ToggleField
              label="Lift / elevator available?"
              description="Helps us plan crew and equipment"
              {...register(`${prefix}.hasLift`)}
            />
          </ConditionalPanel>
        )}

        <ToggleField
          label="Parking available near property?"
          description="On-street, driveway, or allocated bay"
          {...register(`${prefix}.parkingAvailable`)}
        />

        {parkingAvailable && (
          <ConditionalPanel>
            <TextField
              label="Distance from parking to property (meters)"
              type="number"
              min={0}
              {...register(`${prefix}.parkingDistanceMeters`, { valueAsNumber: true })}
              error={fieldErrors?.parkingDistanceMeters?.message}
            />
          </ConditionalPanel>
        )}
      </div>

      {showRouteDistance && (
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <TextField
            label="Approximate distance between addresses (miles)"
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
