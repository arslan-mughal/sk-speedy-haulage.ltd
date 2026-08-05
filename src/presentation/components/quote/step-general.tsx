import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import {
  TextField,
  SelectField,
  RadioCardGroup,
  ToggleField,
  ConditionalPanel,
} from "@/presentation/components/ui/form-fields";

const propertyTypeOptions = [
  { value: "HOUSE", label: "House" },
  { value: "FLAT", label: "Flat" },
  { value: "OFFICE", label: "Office" },
];

const bedroomOptions = [
  { value: "0", label: "Studio" },
  { value: "1", label: "1 bedroom" },
  { value: "2", label: "2 bedrooms" },
  { value: "3", label: "3 bedrooms" },
  { value: "4", label: "4 bedrooms" },
  { value: "5", label: "5+ bedrooms" },
];

const houseFloorOptions = [
  { value: "1", label: "1 floor" },
  { value: "2", label: "2 floors" },
  { value: "3", label: "3+ floors" },
];

const officeSizeOptions = [
  { value: "SMALL", label: "Small", description: "1–10 desks" },
  { value: "MEDIUM", label: "Medium", description: "11–30 desks" },
  { value: "LARGE", label: "Large", description: "30+ desks" },
];

export interface CrewOptionChoice {
  value: string;
  label: string;
  description?: string;
}

interface StepGeneralProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  control: Control<QuoteFormValues>;
  /** Admin-managed list from /admin/crew-options — enabled options only, in display order. */
  crewOptions: CrewOptionChoice[];
}

export function StepGeneral({ register, errors, control, crewOptions }: StepGeneralProps) {
  // The fields shown below change entirely based on property type — this is
  // the first conditional branch point in the quote wizard.
  const propertyType = useWatch({ control, name: "propertyType" });

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-6">
      <TextField label="Moving date (optional)" type="date" {...register("moveDate")} />

      <RadioCardGroup
        legend="Property type"
        name="propertyType"
        options={propertyTypeOptions}
        register={register}
        columns={3}
        error={errors.propertyType?.message}
      />

      {crewOptions.length > 0 && (
        <RadioCardGroup
          legend="Crew / van size"
          name="crewSize"
          options={crewOptions}
          register={register}
          columns={2}
          error={errors.crewSize?.message}
        />
      )}

      {propertyType === "HOUSE" && (
        <ConditionalPanel className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Number of bedrooms"
              options={bedroomOptions}
              {...register("house.bedrooms", { valueAsNumber: true })}
              error={errors.house?.bedrooms?.message}
            />
            <SelectField
              label="Number of floors"
              options={houseFloorOptions}
              {...register("house.floors", { valueAsNumber: true })}
              error={errors.house?.floors?.message}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ToggleField
              label="Garage to clear?"
              description="Tools, bikes, storage boxes"
              {...register("house.hasGarage")}
            />
            <ToggleField
              label="Garden / outdoor items?"
              description="Patio furniture, BBQ, shed contents"
              {...register("house.hasGarden")}
            />
          </div>
        </ConditionalPanel>
      )}

      {propertyType === "FLAT" && (
        <ConditionalPanel className="flex flex-col gap-4">
          <SelectField
            label="Number of bedrooms"
            options={bedroomOptions}
            {...register("flat.bedrooms", { valueAsNumber: true })}
            error={errors.flat?.bedrooms?.message}
          />
          <ToggleField
            label="Balcony or storage unit?"
            description="Outdoor furniture or storage-cage items"
            {...register("flat.hasBalcony")}
          />
        </ConditionalPanel>
      )}

      {propertyType === "OFFICE" && (
        <ConditionalPanel className="flex flex-col gap-4">
          <RadioCardGroup
            legend="Office size"
            name="office.size"
            options={officeSizeOptions}
            register={register}
            columns={3}
            error={errors.office?.size?.message}
          />
          <TextField
            label="Number of desks / workstations"
            type="number"
            min={1}
            {...register("office.deskCount", { valueAsNumber: true })}
            error={errors.office?.deskCount?.message}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ToggleField
              label="IT equipment or server room?"
              description="Desktops, servers, networking gear"
              {...register("office.hasItEquipment")}
            />
            <ToggleField
              label="Meeting room furniture?"
              description="Tables, chairs, AV equipment"
              {...register("office.hasMeetingRoom")}
            />
          </div>
        </ConditionalPanel>
      )}
    </div>
  );
}
