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
  RadioCardGroup,
  ToggleField,
  ConditionalPanel,
} from "@/presentation/components/ui/form-fields";

const houseFloorOptions = [
  { value: "1", label: "1 floor" },
  { value: "2", label: "2 floors" },
  { value: "3", label: "3+ floors" },
];

export interface OptionChoice {
  value: string;
  label: string;
  description?: string;
}

interface StepGeneralProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  control: Control<QuoteFormValues>;
  /** Enabled fields for this step, already sorted by admin-set order — see /admin/quote-fields. */
  fields: FieldConfigRecord[];
  /** Admin-created fields for this step — see /admin/quote-fields. */
  customFields: CustomFieldRecord[];
  /** All admin-managed choice lists — see /admin/quote-options — enabled options only, in display order. */
  propertyTypeOptions: OptionChoice[];
  crewOptions: OptionChoice[];
  officeSizeOptions: OptionChoice[];
  bedroomOptions: OptionChoice[];
}

/** Which property type a Move Details field belongs to — null means it always shows. */
function ownerOf(fieldKey: string): "HOUSE" | "FLAT" | "OFFICE" | null {
  if (fieldKey.startsWith("house.")) return "HOUSE";
  if (fieldKey.startsWith("flat.")) return "FLAT";
  if (fieldKey.startsWith("office.")) return "OFFICE";
  return null;
}

function renderGeneralField(
  field: FieldConfigRecord,
  ctx: {
    register: UseFormRegister<QuoteFormValues>;
    errors: FieldErrors<QuoteFormValues>;
    propertyTypeOptions: OptionChoice[];
    crewOptions: OptionChoice[];
  }
) {
  const { register, errors, propertyTypeOptions, crewOptions } = ctx;
  switch (field.fieldKey) {
    case "moveDate":
      return <TextField key={field.fieldKey} label={displayLabel(field)} type="date" {...register("moveDate")} />;
    case "propertyType":
      return (
        <RadioCardGroup
          key={field.fieldKey}
          legend={field.label}
          name="propertyType"
          options={propertyTypeOptions}
          register={register}
          columns={3}
          error={errors.propertyType?.message}
        />
      );
    case "crewSize":
      return crewOptions.length > 0 ? (
        <RadioCardGroup
          key={field.fieldKey}
          legend={displayLabel(field)}
          name="crewSize"
          options={crewOptions}
          register={register}
          columns={2}
          error={errors.crewSize?.message}
        />
      ) : null;
    default:
      return null;
  }
}

function renderHouseField(
  field: FieldConfigRecord,
  register: UseFormRegister<QuoteFormValues>,
  errors: FieldErrors<QuoteFormValues>,
  bedroomOptions: OptionChoice[]
) {
  switch (field.fieldKey) {
    case "house.bedrooms":
      return (
        <SelectField
          key={field.fieldKey}
          label={displayLabel(field)}
          options={bedroomOptions}
          {...register("house.bedrooms", { valueAsNumber: true })}
          error={errors.house?.bedrooms?.message}
        />
      );
    case "house.floors":
      return (
        <SelectField
          key={field.fieldKey}
          label={displayLabel(field)}
          options={houseFloorOptions}
          {...register("house.floors", { valueAsNumber: true })}
          error={errors.house?.floors?.message}
        />
      );
    case "house.hasGarage":
      return (
        <ToggleField
          key={field.fieldKey}
          label={field.label}
          description="Tools, bikes, storage boxes"
          {...register("house.hasGarage")}
        />
      );
    case "house.hasGarden":
      return (
        <ToggleField
          key={field.fieldKey}
          label={field.label}
          description="Patio furniture, BBQ, shed contents"
          {...register("house.hasGarden")}
        />
      );
    default:
      return null;
  }
}

function renderFlatField(
  field: FieldConfigRecord,
  register: UseFormRegister<QuoteFormValues>,
  errors: FieldErrors<QuoteFormValues>,
  bedroomOptions: OptionChoice[]
) {
  switch (field.fieldKey) {
    case "flat.bedrooms":
      return (
        <SelectField
          key={field.fieldKey}
          label={displayLabel(field)}
          options={bedroomOptions}
          {...register("flat.bedrooms", { valueAsNumber: true })}
          error={errors.flat?.bedrooms?.message}
        />
      );
    case "flat.hasBalcony":
      return (
        <ToggleField
          key={field.fieldKey}
          label={field.label}
          description="Outdoor furniture or storage-cage items"
          {...register("flat.hasBalcony")}
        />
      );
    default:
      return null;
  }
}

function renderOfficeField(
  field: FieldConfigRecord,
  register: UseFormRegister<QuoteFormValues>,
  errors: FieldErrors<QuoteFormValues>,
  officeSizeOptions: OptionChoice[]
) {
  switch (field.fieldKey) {
    case "office.size":
      return (
        <RadioCardGroup
          key={field.fieldKey}
          legend={field.label}
          name="office.size"
          options={officeSizeOptions}
          register={register}
          columns={3}
          error={errors.office?.size?.message}
        />
      );
    case "office.deskCount":
      return (
        <TextField
          key={field.fieldKey}
          label={displayLabel(field)}
          type="number"
          min={1}
          {...register("office.deskCount", { valueAsNumber: true })}
          error={errors.office?.deskCount?.message}
        />
      );
    case "office.hasItEquipment":
      return (
        <ToggleField
          key={field.fieldKey}
          label={field.label}
          description="Desktops, servers, networking gear"
          {...register("office.hasItEquipment")}
        />
      );
    case "office.hasMeetingRoom":
      return (
        <ToggleField
          key={field.fieldKey}
          label={field.label}
          description="Tables, chairs, AV equipment"
          {...register("office.hasMeetingRoom")}
        />
      );
    default:
      return null;
  }
}

export function StepGeneral({
  register,
  errors,
  control,
  fields,
  customFields,
  propertyTypeOptions,
  crewOptions,
  officeSizeOptions,
  bedroomOptions,
}: StepGeneralProps) {
  // The fields shown below change entirely based on property type — this is
  // the first conditional branch point in the quote wizard.
  const propertyType = useWatch({ control, name: "propertyType" });

  const generalFields = fields.filter((f) => ownerOf(f.fieldKey) === null);
  const propertyFields = fields.filter((f) => ownerOf(f.fieldKey) === propertyType);

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-6">
      {generalFields.map((field) => renderGeneralField(field, { register, errors, propertyTypeOptions, crewOptions }))}

      {propertyType === "HOUSE" && propertyFields.length > 0 && (
        <ConditionalPanel className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {propertyFields
              .filter((f) => f.fieldKey === "house.bedrooms" || f.fieldKey === "house.floors")
              .map((field) => renderHouseField(field, register, errors, bedroomOptions))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {propertyFields
              .filter((f) => f.fieldKey === "house.hasGarage" || f.fieldKey === "house.hasGarden")
              .map((field) => renderHouseField(field, register, errors, bedroomOptions))}
          </div>
        </ConditionalPanel>
      )}

      {propertyType === "FLAT" && propertyFields.length > 0 && (
        <ConditionalPanel className="flex flex-col gap-4">
          {propertyFields.map((field) => renderFlatField(field, register, errors, bedroomOptions))}
        </ConditionalPanel>
      )}

      {propertyType === "OFFICE" && propertyFields.length > 0 && (
        <ConditionalPanel className="flex flex-col gap-4">
          {propertyFields
            .filter((f) => f.fieldKey === "office.size")
            .map((field) => renderOfficeField(field, register, errors, officeSizeOptions))}
          {propertyFields
            .filter((f) => f.fieldKey === "office.deskCount")
            .map((field) => renderOfficeField(field, register, errors, officeSizeOptions))}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {propertyFields
              .filter((f) => f.fieldKey === "office.hasItEquipment" || f.fieldKey === "office.hasMeetingRoom")
              .map((field) => renderOfficeField(field, register, errors, officeSizeOptions))}
          </div>
        </ConditionalPanel>
      )}

      <CustomFieldsBlock fields={customFields} register={register} errors={errors} />
    </div>
  );
}
