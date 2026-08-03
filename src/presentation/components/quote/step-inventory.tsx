import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type { QuoteFormValues } from "@/application/dto/quote-schema";
import {
  SelectField,
  ToggleField,
  TextAreaField,
  ConditionalPanel,
  CheckboxItem,
  CheckboxGrid,
  RoomBlock,
  InventorySectionLabel,
} from "@/presentation/components/ui/form-fields";

interface StepInventoryProps {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  control: Control<QuoteFormValues>;
}

const livingItems = [
  ["sofa", "Sofa"],
  ["tv", "TV & stand"],
  ["coffee", "Coffee table"],
  ["bookshelf", "Bookshelf"],
  ["armchair", "Armchair"],
  ["rug", "Rug"],
] as const;

const houseKitchenItems = [
  ["fridge", "Fridge / freezer"],
  ["washer", "Washing machine"],
  ["dishwasher", "Dishwasher"],
  ["dining", "Dining table & chairs"],
  ["microwave", "Microwave"],
] as const;

const flatKitchenItems = [
  ["fridge", "Fridge / freezer"],
  ["washer", "Washing machine"],
  ["microwave", "Microwave"],
  ["dining", "Small dining table"],
] as const;

const bedroomItems = [
  ["bed", "Bed frame & mattress"],
  ["wardrobe", "Wardrobe"],
  ["drawers", "Chest of drawers"],
  ["bedside", "Bedside table"],
] as const;

const flatBedroomItems = [
  ["bed", "Bed frame & mattress"],
  ["wardrobe", "Wardrobe"],
  ["bedside", "Bedside table"],
] as const;

const garageItems = [
  ["tools", "Tools / workbench"],
  ["bikes", "Bicycles"],
  ["boxes", "Storage boxes"],
  ["lawnmower", "Lawnmower"],
] as const;

const gardenItems = [
  ["patio", "Patio furniture"],
  ["bbq", "BBQ"],
  ["shed", "Shed contents"],
  ["pots", "Plant pots"],
] as const;

const balconyItems = [
  ["furniture", "Balcony furniture"],
  ["boxes", "Storage boxes"],
  ["bike", "Bicycle"],
] as const;

const officeFurnitureItems = [
  ["desks", "Desks"],
  ["chairs", "Office chairs"],
  ["filing", "Filing cabinets"],
  ["reception", "Reception furniture"],
  ["sofas", "Waiting-area sofas"],
] as const;

const officeItItems = [
  ["desktops", "Desktop computers"],
  ["servers", "Servers / server racks"],
  ["printers", "Printers / copiers"],
  ["networking", "Networking equipment"],
] as const;

const officeMeetingItems = [
  ["table", "Meeting table"],
  ["chairs", "Meeting chairs"],
  ["screen", "Whiteboard / screen"],
  ["av", "AV equipment"],
] as const;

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

const packingTypeOptions = [
  { value: "FULL", label: "Full packing service" },
  { value: "PARTIAL", label: "Partial packing (fragile items only)" },
  { value: "MATERIALS_ONLY", label: "Packing materials only (self-pack)" },
];

function CheckboxRow({
  items,
  register,
  base,
}: {
  items: readonly (readonly [string, string])[];
  register: UseFormRegister<QuoteFormValues>;
  base: string;
}) {
  return (
    <CheckboxGrid>
      {items.map(([key, label]) => (
        // Item taxonomy lives in the presentation layer (see domain/entities/quote-request.ts),
        // so this dynamic path is intentional — every leaf here is a plain boolean.
        <CheckboxItem key={key} label={label} {...register(`${base}.${key}` as never)} />
      ))}
    </CheckboxGrid>
  );
}

export function StepInventory({ register, errors, control }: StepInventoryProps) {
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
          <div className="flex flex-col gap-3">
            <InventorySectionLabel>Living room</InventorySectionLabel>
            <CheckboxRow items={livingItems} register={register} base="inventoryItems.house.living" />
          </div>
          <div className="flex flex-col gap-3">
            <InventorySectionLabel>Kitchen &amp; dining</InventorySectionLabel>
            <CheckboxRow
              items={houseKitchenItems}
              register={register}
              base="inventoryItems.house.kitchen"
            />
          </div>
          {houseBedroomCount > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Bedrooms</InventorySectionLabel>
              <div className="flex flex-col gap-3">
                {Array.from({ length: houseBedroomCount }).map((_, i) => (
                  <RoomBlock key={i} title={`Bedroom ${i + 1}`}>
                    <CheckboxRow
                      items={bedroomItems}
                      register={register}
                      base={`inventoryItems.house.bedrooms.${i}`}
                    />
                  </RoomBlock>
                ))}
              </div>
            </div>
          )}
          {hasGarage && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Garage</InventorySectionLabel>
              <CheckboxRow items={garageItems} register={register} base="inventoryItems.house.garage" />
            </div>
          )}
          {hasGarden && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Garden</InventorySectionLabel>
              <CheckboxRow items={gardenItems} register={register} base="inventoryItems.house.garden" />
            </div>
          )}
          <SelectField label="Approximate number of boxes" options={houseBoxOptions} {...register("boxesEstimate")} />
        </div>
      )}

      {propertyType === "FLAT" && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <InventorySectionLabel>Main living area</InventorySectionLabel>
            <CheckboxRow items={livingItems.slice(0, 4)} register={register} base="inventoryItems.flat.main" />
          </div>
          <div className="flex flex-col gap-3">
            <InventorySectionLabel>Kitchen</InventorySectionLabel>
            <CheckboxRow
              items={flatKitchenItems}
              register={register}
              base="inventoryItems.flat.kitchen"
            />
          </div>
          {flatBedroomCount > 0 && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Bedrooms</InventorySectionLabel>
              <div className="flex flex-col gap-3">
                {Array.from({ length: flatBedroomCount }).map((_, i) => (
                  <RoomBlock key={i} title={`Bedroom ${i + 1}`}>
                    <CheckboxRow
                      items={flatBedroomItems}
                      register={register}
                      base={`inventoryItems.flat.bedrooms.${i}`}
                    />
                  </RoomBlock>
                ))}
              </div>
            </div>
          )}
          {hasBalcony && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Balcony / storage</InventorySectionLabel>
              <CheckboxRow items={balconyItems} register={register} base="inventoryItems.flat.balcony" />
            </div>
          )}
          <SelectField label="Approximate number of boxes" options={flatBoxOptions} {...register("boxesEstimate")} />
        </div>
      )}

      {propertyType === "OFFICE" && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <InventorySectionLabel>Furniture</InventorySectionLabel>
            <CheckboxRow
              items={officeFurnitureItems}
              register={register}
              base="inventoryItems.office.furniture"
            />
          </div>
          {hasItEquipment && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>IT equipment</InventorySectionLabel>
              <CheckboxRow items={officeItItems} register={register} base="inventoryItems.office.it" />
            </div>
          )}
          {hasMeetingRoom && (
            <div className="flex flex-col gap-3">
              <InventorySectionLabel>Meeting room</InventorySectionLabel>
              <CheckboxRow
                items={officeMeetingItems}
                register={register}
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

        <ToggleField
          label="Disassembly / reassembly required?"
          description="Beds, wardrobes, desks, office partitions, etc."
          {...register("needsDisassembly")}
        />
        {needsDisassembly && (
          <ConditionalPanel>
            <TextAreaField
              label="Which items need disassembling / reassembling?"
              placeholder="e.g. double bed, wardrobe x2, flat-pack desk"
              {...register("itemsForAssembly")}
              error={errors.itemsForAssembly?.message}
            />
          </ConditionalPanel>
        )}

        <ToggleField
          label="Packing service required?"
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

        <ToggleField
          label="Fragile or high-value items?"
          description="Antiques, artwork, pianos, safes"
          {...register("hasFragileItems")}
        />
        {hasFragileItems && (
          <ConditionalPanel>
            <TextAreaField
              label="Describe the fragile / high-value items"
              {...register("fragileDetails")}
              error={errors.fragileDetails?.message}
            />
          </ConditionalPanel>
        )}

        <TextAreaField
          label="Additional notes for the crew (optional)"
          placeholder="Anything else worth knowing before your move"
          {...register("notes")}
        />
      </div>
    </div>
  );
}
