import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import type { FieldConfigRecord } from "@/domain/entities/field-config";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { displayLabel } from "@/presentation/components/quote/field-config-utils";
import { CustomFieldsBlock } from "@/presentation/components/quote/custom-fields-block";
import {
  SelectField,
  ToggleField,
  TextAreaField,
  ConditionalPanel,
  QuantityItem,
  QuantityGrid,
  RoomBlock,
  InventorySectionLabel,
} from "@/presentation/components/ui/form-fields";

export interface InventoryOptionChoice {
  value: string;
  label: string;
}

/** Admin-managed item lists per room — see /admin/inventory-items — enabled items only, in display order. */
export interface InventoryOptionSet {
  house: {
    living: InventoryOptionChoice[];
    kitchen: InventoryOptionChoice[];
    bedroom: InventoryOptionChoice[];
    garage: InventoryOptionChoice[];
    garden: InventoryOptionChoice[];
  };
  flat: {
    main: InventoryOptionChoice[];
    kitchen: InventoryOptionChoice[];
    bedroom: InventoryOptionChoice[];
    balcony: InventoryOptionChoice[];
  };
  office: {
    furniture: InventoryOptionChoice[];
    it: InventoryOptionChoice[];
    meeting: InventoryOptionChoice[];
  };
}

interface StepInventoryProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  control: Control<QuoteFormValues>;
  /** Enabled top-level fields for this step, admin-sorted — see /admin/quote-fields. The room-by-room checklist below isn't part of this system. */
  fields: FieldConfigRecord[];
  /** Admin-created fields for this step — see /admin/quote-fields. */
  customFields: CustomFieldRecord[];
  /** Admin-managed list from /admin/quote-options (group "packing-type") — enabled options only. */
  packingTypeOptions: { value: string; label: string; description?: string }[];
  /** Admin-managed room-by-room checklist items — see /admin/inventory-items. */
  inventoryOptions: InventoryOptionSet;
}

const houseBoxOptions = [
  { value: "1-10", label: "1–10 boxes" },
  { value: "11-20", label: "11–20 boxes" },
  { value: "21-30", label: "21–30 boxes" },
  { value: "30+", label: "30+ boxes" },
];

const flatBoxOptions = [
  { value: "1-5", label: "1–5 boxes" },
  { value: "6-15", label: "6–15 boxes" },
  { value: "16-25", label: "16–25 boxes" },
  { value: "25+", label: "25+ boxes" },
];

const officeBoxOptions = [
  { value: "1-10", label: "1–10 boxes / files" },
  { value: "11-25", label: "11–25 boxes / files" },
  { value: "26-50", label: "26–50 boxes / files" },
  { value: "50+", label: "50+ boxes / files" },
];

function QuantityRow({
  items,
  control,
  base,
}: {
  items: InventoryOptionChoice[];
  control: Control<QuoteFormValues>;
  base: string;
}) {
  if (items.length === 0) return null;
  return (
    <QuantityGrid>
      {items.map((item) => (
        // Item taxonomy is admin-managed (see /admin/inventory-items), so
        // this dynamic path is intentional — every leaf here is a plain quantity.
        <QuantityItem key={item.value} label={item.label} name={`${base}.${item.value}` as never} control={control} />
      ))}
    </QuantityGrid>
  );
}

export function StepInventory({
  register,
  errors,
  control,
  fields,
  customFields,
  packingTypeOptions,
  inventoryOptions,
}: StepInventoryProps) {
  const propertyType = useWatch({ control, name: "propertyType" });
  const houseBedrooms = useWatch({ control, name: "house.bedrooms" });
  const flatBedrooms = useWatch({ control, name: "flat.bedrooms" });
  const hasGarage = useWatch({ control, name: "house.hasGarage" });
  const hasGarden = useWatch({ control, name: "house.hasGarden" });
  const hasBalcony = useWatch({ control, name: "flat.hasBalcony" });
  const hasItEquipment = useWatch({ control, name: "office.hasItEquipment" });
  const hasMeetingRoom = useWatch({ control, name: "office.hasMeetingRoom" });

  const needsDisassembly = useWatch({ control, name: "needsDisassembly" });
  const packingService = useWatch({ control, name: "packingService" });
  const hasFragileItems = useWatch({ control, name: "hasFragileItems" });

  const houseBedroomCount = typeof houseBedrooms === "number" ? houseBedrooms : 0;
  const flatBedroomCount = typeof flatBedrooms === "number" ? flatBedrooms : 0;

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-ink/10 bg-white p-6">
      {/* --- fully conditional checklist, tailored to the selected property type --- */}
      {propertyType === "HOUSE" && (
        <div className="flex flex-col gap-5">
          {inventoryOptions.house.living.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Living room</InventorySectionLabel>
              <QuantityRow items={inventoryOptions.house.living} control={control} base="inventoryItems.house.living" />
            </div>
          )}
          {inventoryOptions.house.kitchen.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Kitchen &amp; dining</InventorySectionLabel>
              <QuantityRow
                items={inventoryOptions.house.kitchen}
                control={control}
                base="inventoryItems.house.kitchen"
              />
            </div>
          )}
          {houseBedroomCount > 0 && inventoryOptions.house.bedroom.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Bedrooms</InventorySectionLabel>
              <div className="flex flex-col gap-3">
                {Array.from({ length: houseBedroomCount }).map((_, i) => (
                  <RoomBlock key={i} title={`Bedroom ${i + 1}`}>
                    <QuantityRow
                      items={inventoryOptions.house.bedroom}
                      control={control}
                      base={`inventoryItems.house.bedrooms.${i}`}
                    />
                  </RoomBlock>
                ))}
              </div>
            </div>
          )}
          {hasGarage && inventoryOptions.house.garage.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Garage</InventorySectionLabel>
              <QuantityRow items={inventoryOptions.house.garage} control={control} base="inventoryItems.house.garage" />
            </div>
          )}
          {hasGarden && inventoryOptions.house.garden.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Garden</InventorySectionLabel>
              <QuantityRow items={inventoryOptions.house.garden} control={control} base="inventoryItems.house.garden" />
            </div>
          )}
          <SelectField label="Approximate number of boxes" options={houseBoxOptions} {...register("boxesEstimate")} />
        </div>
      )}

      {propertyType === "FLAT" && (
        <div className="flex flex-col gap-5">
          {inventoryOptions.flat.main.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Main living area</InventorySectionLabel>
              <QuantityRow items={inventoryOptions.flat.main} control={control} base="inventoryItems.flat.main" />
            </div>
          )}
          {inventoryOptions.flat.kitchen.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Kitchen</InventorySectionLabel>
              <QuantityRow
                items={inventoryOptions.flat.kitchen}
                control={control}
                base="inventoryItems.flat.kitchen"
              />
            </div>
          )}
          {flatBedroomCount > 0 && inventoryOptions.flat.bedroom.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Bedrooms</InventorySectionLabel>
              <div className="flex flex-col gap-3">
                {Array.from({ length: flatBedroomCount }).map((_, i) => (
                  <RoomBlock key={i} title={`Bedroom ${i + 1}`}>
                    <QuantityRow
                      items={inventoryOptions.flat.bedroom}
                      control={control}
                      base={`inventoryItems.flat.bedrooms.${i}`}
                    />
                  </RoomBlock>
                ))}
              </div>
            </div>
          )}
          {hasBalcony && inventoryOptions.flat.balcony.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Balcony / storage</InventorySectionLabel>
              <QuantityRow items={inventoryOptions.flat.balcony} control={control} base="inventoryItems.flat.balcony" />
            </div>
          )}
          <SelectField label="Approximate number of boxes" options={flatBoxOptions} {...register("boxesEstimate")} />
        </div>
      )}

      {propertyType === "OFFICE" && (
        <div className="flex flex-col gap-5">
          {inventoryOptions.office.furniture.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Furniture</InventorySectionLabel>
              <QuantityRow
                items={inventoryOptions.office.furniture}
                control={control}
                base="inventoryItems.office.furniture"
              />
            </div>
          )}
          {hasItEquipment && inventoryOptions.office.it.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>IT equipment</InventorySectionLabel>
              <QuantityRow items={inventoryOptions.office.it} control={control} base="inventoryItems.office.it" />
            </div>
          )}
          {hasMeetingRoom && inventoryOptions.office.meeting.length > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Meeting room</InventorySectionLabel>
              <QuantityRow
                items={inventoryOptions.office.meeting}
                control={control}
                base="inventoryItems.office.meeting"
              />
            </div>
          )}
          <SelectField label="Approximate number of boxes / files" options={officeBoxOptions} {...register("boxesEstimate")} />
        </div>
      )}

      {/* --- additional services, shown regardless of property type --- */}
      <div className="flex flex-col gap-4 border-t border-cargo-line pt-5">
        <InventorySectionLabel>Additional services</InventorySectionLabel>

        {fields.map((field) => {
          switch (field.fieldKey) {
            case "needsDisassembly":
              return (
                <div key={field.fieldKey} className="flex flex-col gap-4">
                  <ToggleField
                    label={field.label}
                    description="Beds, wardrobes, desks, office partitions, etc."
                    {...register("needsDisassembly")}
                  />
                  {needsDisassembly && fields.some((f) => f.fieldKey === "itemsForAssembly") && (
                    <ConditionalPanel>
                      <TextAreaField
                        label={displayLabel(fields.find((f) => f.fieldKey === "itemsForAssembly")!)}
                        placeholder="e.g. double bed, wardrobe x2, flat-pack desk"
                        {...register("itemsForAssembly")}
                        error={errors.itemsForAssembly?.message}
                      />
                    </ConditionalPanel>
                  )}
                </div>
              );
            case "packingService":
              return (
                <div key={field.fieldKey} className="flex flex-col gap-4">
                  <ToggleField
                    label={field.label}
                    description="Let our crew pack your items for you"
                    {...register("packingService")}
                  />
                  {packingService && (
                    <ConditionalPanel>
                      <SelectField
                        label="Packing service level"
                        options={packingTypeOptions}
                        {...register("packingType")}
                        error={errors.packingType?.message}
                      />
                    </ConditionalPanel>
                  )}
                </div>
              );
            case "hasFragileItems":
              return (
                <div key={field.fieldKey} className="flex flex-col gap-4">
                  <ToggleField
                    label={field.label}
                    description="Antiques, artwork, pianos, safes"
                    {...register("hasFragileItems")}
                  />
                  {hasFragileItems && fields.some((f) => f.fieldKey === "fragileDetails") && (
                    <ConditionalPanel>
                      <TextAreaField
                        label={displayLabel(fields.find((f) => f.fieldKey === "fragileDetails")!)}
                        {...register("fragileDetails")}
                        error={errors.fragileDetails?.message}
                      />
                    </ConditionalPanel>
                  )}
                </div>
              );
            case "notes":
              return (
                <TextAreaField
                  key={field.fieldKey}
                  label={displayLabel(field)}
                  placeholder="Anything else worth knowing before your move"
                  {...register("notes")}
                />
              );
            // itemsForAssembly and fragileDetails are rendered inline with
            // their parent toggle above, not as independent rows here.
            case "itemsForAssembly":
            case "fragileDetails":
              return null;
            default:
              return null;
          }
        })}

        <CustomFieldsBlock fields={customFields} register={register} errors={errors} />
      </div>
    </div>
  );
}
