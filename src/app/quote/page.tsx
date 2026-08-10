import type { Metadata } from "next";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { fieldConfigRepository } from "@/infrastructure/repositories/field-config-repository";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { QUOTE_STEPS, type QuoteStep } from "@/domain/entities/field-config";
import { INVENTORY_OPTION_GROUPS } from "@/domain/entities/quote-option";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { QuoteWizard } from "@/presentation/components/quote/quote-wizard";
import { TestimonialsSection } from "@/presentation/components/marketing/testimonials-section";
import type { InventoryOptionSet } from "@/presentation/components/quote/step-inventory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Tell us about your move — pickup and drop-off details, inventory, and any extras — and our team will get back to you with a quote.",
};

function toChoices(options: { value: string; label: string; description?: string }[]) {
  return options.map((o) => ({ value: o.value, label: o.label, description: o.description }));
}

export default async function QuotePage() {
  const [settings, optionsByGroup, allFields, customFieldsByStep] = await Promise.all([
    getSiteSettings(),
    quoteOptionRepository.listEnabledForGroups([
      "crew-size",
      "property-type",
      "office-size",
      "packing-type",
      "bedrooms",
      ...INVENTORY_OPTION_GROUPS,
    ]),
    fieldConfigRepository.listAll(),
    customFieldRepository.listEnabledByStepAll(),
  ]);

  // Enabled fields only, already grouped and sorted per step — this is what
  // actually drives which fields render, in what order, with what label.
  const fieldsByStep = Object.fromEntries(
    QUOTE_STEPS.map((step) => [step, allFields.filter((f) => f.step === step && f.enabled)])
  ) as Record<QuoteStep, typeof allFields>;

  // Room-by-room inventory checklist — see /admin/inventory-items.
  const inventoryOptions: InventoryOptionSet = {
    house: {
      living: toChoices(optionsByGroup["inventory-house-living"]),
      kitchen: toChoices(optionsByGroup["inventory-house-kitchen"]),
      bedroom: toChoices(optionsByGroup["inventory-house-bedroom"]),
      garage: toChoices(optionsByGroup["inventory-house-garage"]),
      garden: toChoices(optionsByGroup["inventory-house-garden"]),
    },
    flat: {
      main: toChoices(optionsByGroup["inventory-flat-main"]),
      kitchen: toChoices(optionsByGroup["inventory-flat-kitchen"]),
      bedroom: toChoices(optionsByGroup["inventory-flat-bedroom"]),
      balcony: toChoices(optionsByGroup["inventory-flat-balcony"]),
    },
    office: {
      furniture: toChoices(optionsByGroup["inventory-office-furniture"]),
      it: toChoices(optionsByGroup["inventory-office-it"]),
      meeting: toChoices(optionsByGroup["inventory-office-meeting"]),
    },
  };

  return (
    <>
    <Section className="pb-24 pt-12">
      <Container className="max-w-3xl">
        <div className="mb-10 text-center">
          <Eyebrow className="justify-center">Request a quote</Eyebrow>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Tell us about your move
          </h1>
          <p className="mt-3 text-slate">
            Takes about three minutes. We&apos;ll be in touch with a quote — no card details, no
            obligation to book.
          </p>
        </div>

        <QuoteWizard
          contact={{ phone: settings.phone, email: settings.email, whatsappNumber: settings.whatsappNumber }}
          fieldsByStep={fieldsByStep}
          customFieldsByStep={customFieldsByStep}
          propertyTypeOptions={toChoices(optionsByGroup["property-type"])}
          crewOptions={toChoices(optionsByGroup["crew-size"])}
          officeSizeOptions={toChoices(optionsByGroup["office-size"])}
          bedroomOptions={toChoices(optionsByGroup["bedrooms"])}
          packingTypeOptions={toChoices(optionsByGroup["packing-type"])}
          inventoryOptions={inventoryOptions}
        />
      </Container>
    </Section>
    <TestimonialsSection className="bg-cargo-dim/50" />
    </>
  );
}
