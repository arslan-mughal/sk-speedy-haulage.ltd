import type { Metadata } from "next";
import { fieldConfigRepository } from "@/infrastructure/repositories/field-config-repository";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { FIELD_CATALOG, QUOTE_STEPS, type QuoteStep } from "@/domain/entities/field-config";
import { QuoteFieldsTabs } from "@/presentation/components/admin/quote-fields-tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quote Form Fields",
  robots: { index: false, follow: false },
};

export default async function AdminQuoteFieldsPage() {
  const [allFields, allCustomFields] = await Promise.all([
    fieldConfigRepository.listAll(),
    customFieldRepository.listAll(),
  ]);

  const fieldsByStep = Object.fromEntries(
    QUOTE_STEPS.map((step) => [step, allFields.filter((f) => f.step === step)])
  ) as Record<QuoteStep, typeof allFields>;

  const customFieldsByStep = Object.fromEntries(
    QUOTE_STEPS.map((step) => [step, allCustomFields.filter((f) => f.step === step)])
  ) as Record<QuoteStep, typeof allCustomFields>;

  const catalogByKey = Object.fromEntries(FIELD_CATALOG.map((entry) => [entry.key, entry]));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Quote form fields</h1>
        <p className="mt-1 text-sm text-slate">
          Rename, reorder, hide, or mark fields optional across every step of the quote form —
          Personal Information, Move Details, Collection, Delivery, and Inventory. Need a
          question that isn&apos;t listed? Add your own field under &ldquo;Custom fields&rdquo;
          on any step. For the dropdown choices themselves (crew size, office size, packing type,
          etc.), see{" "}
          <a href="/admin/quote-options" className="font-medium text-route underline">
            Quote form options
          </a>
          , and for the room-by-room inventory checklist, see{" "}
          <a href="/admin/inventory-items" className="font-medium text-route underline">
            Inventory checklist
          </a>
          .
        </p>
      </div>

      <QuoteFieldsTabs fieldsByStep={fieldsByStep} catalogByKey={catalogByKey} customFieldsByStep={customFieldsByStep} />
    </div>
  );
}
