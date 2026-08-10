"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import {
  buildQuoteFormSchema,
  quoteStepFields,
  type QuoteFormValues,
} from "@/application/dto/quote-schema";
import type { FieldConfigRecord, QuoteStep } from "@/domain/entities/field-config";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";
import { RouteStepper } from "@/presentation/components/quote/route-stepper";
import { StepPersonal } from "@/presentation/components/quote/step-personal";
import { StepGeneral, type OptionChoice } from "@/presentation/components/quote/step-general";
import { LocationStepFields } from "@/presentation/components/quote/location-step-fields";
import { StepInventory, type InventoryOptionSet } from "@/presentation/components/quote/step-inventory";
import {
  QuoteSubmittedCard,
  type QuoteResult,
} from "@/presentation/components/quote/quote-submitted-card";
import { Button } from "@/presentation/components/ui/button";

const STEP_LABELS = ["Personal Info", "Move Details", "Collection", "Delivery", "Inventory"];

// Maps wizard step index -> the QuoteStep key used everywhere custom fields
// and field configs are looked up by step (see /admin/quote-fields).
// Declared as a const-asserted tuple (not QuoteStep[]) so indexing by the
// wizard's numeric step state resolves to QuoteStep, not QuoteStep |
// undefined, under the project's noUncheckedIndexedAccess setting — same
// pattern as quoteStepFields in quote-schema.ts.
const STEP_KEYS = ["personal", "move-details", "collection", "delivery", "inventory"] as const satisfies readonly QuoteStep[];

const defaultValues: Partial<QuoteFormValues> = {
  propertyType: "HOUSE",
  house: { bedrooms: 2, floors: 1, hasGarage: false, hasGarden: false },
  pickup: {
    address: "",
    postcode: "",
    floor: 0,
    hasLift: false,
    parkingAvailable: true,
    parkingDistanceMeters: 0,
  },
  drop: {
    address: "",
    postcode: "",
    floor: 0,
    hasLift: false,
    parkingAvailable: true,
    parkingDistanceMeters: 0,
  },
  approxDistanceMiles: undefined,
  inventoryItems: {},
  needsDisassembly: false,
  packingService: false,
  hasFragileItems: false,
  customFields: {},
};

interface ContactInfo {
  phone: string;
  email: string;
  whatsappNumber?: string;
}

export function QuoteWizard({
  contact,
  fieldsByStep,
  customFieldsByStep,
  propertyTypeOptions,
  crewOptions,
  officeSizeOptions,
  bedroomOptions,
  packingTypeOptions,
  inventoryOptions,
}: {
  contact: ContactInfo;
  /** Enabled fields per step, already sorted by admin-set order — see /admin/quote-fields. */
  fieldsByStep: Record<QuoteStep, FieldConfigRecord[]>;
  /** Admin-created fields per step, already sorted by admin-set order — see /admin/quote-fields. */
  customFieldsByStep: Record<QuoteStep, CustomFieldRecord[]>;
  /** Enabled option lists, admin-managed — see /admin/quote-options. */
  propertyTypeOptions: OptionChoice[];
  crewOptions: OptionChoice[];
  officeSizeOptions: OptionChoice[];
  bedroomOptions: OptionChoice[];
  packingTypeOptions: OptionChoice[];
  /** Admin-managed room-by-room checklist items — see /admin/inventory-items. */
  inventoryOptions: InventoryOptionSet;
}) {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [honeypotValue, setHoneypotValue] = useState("");
  // Captured once, at first render, so the server can tell how long the
  // visitor actually spent on the wizard — see lib/spam-protection.ts.
  const [formRenderedAt] = useState(() => Date.now());

  // A flat fieldKey -> config lookup, built once from the per-step lists —
  // this is what actually drives which fields are required in validation,
  // both here (client) and in /api/quote (server), from the same source.
  const fieldConfigMap = useMemo(() => {
    const map: Record<string, FieldConfigRecord> = {};
    for (const fields of Object.values(fieldsByStep)) {
      for (const field of fields) map[field.fieldKey] = field;
    }
    return map;
  }, [fieldsByStep]);

  // Every admin-created custom field, across every step, flattened — used
  // only for the final defense-in-depth required-check at submit time (see
  // buildQuoteFormSchema). Per-step gating below uses customFieldsByStep directly.
  const allCustomFields = useMemo(
    () => Object.values(customFieldsByStep).flat(),
    [customFieldsByStep]
  );

  // Typed explicitly as ReturnType<typeof buildQuoteFormSchema> rather than
  // left to inference — with zod's effects/object generics, a separately
  // *inferred* schema (even if structurally identical to the one
  // QuoteFormValues comes from) can end up a nominally distinct type to a
  // strict checker, which then rejects it as the useForm resolver. Pinning
  // both to the same type reference avoids that.
  const quoteFormSchema: ReturnType<typeof buildQuoteFormSchema> = useMemo(
    () => buildQuoteFormSchema(fieldConfigMap, allCustomFields),
    [fieldConfigMap, allCustomFields]
  );

  const {
    register,
    control,
    trigger,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues,
    mode: "onTouched",
  });

  const isLastStep = step === STEP_LABELS.length - 1;

  // Anchor at the top of the wizard. Each step (and the final success card)
  // can render at a very different height, and browsers keep the scroll
  // position fixed relative to the page rather than the new content — which
  // is what makes "Continue" / "Submit" appear to jump to the footer. We
  // scroll this anchor into view whenever the step (or the result) changes,
  // skipping the very first render so the page doesn't jump on load.
  const topAnchorRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    topAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, result]);

  /**
   * Required custom fields (see /admin/quote-fields) are checked manually
   * here rather than through the zod resolver's per-step `trigger()` call.
   * The resolver's required-check (in buildQuoteFormSchema) runs against
   * *every* custom field at once, with no notion of "current step" — if it
   * were wired into quoteStepFields, moving past step 1 could block on a
   * required field that only appears on step 5. Toggles are always
   * "answered" true/false, so only text/number/select need this.
   */
  function validateCustomFieldsForStep(stepIndex: number): boolean {
    // `?? STEP_KEYS[0]` guarantees a non-undefined QuoteStep regardless of
    // how strictly a given TypeScript version treats tuple indexing by a
    // non-literal number under noUncheckedIndexedAccess — stepIndex is
    // always in range in practice (bounded by STEP_LABELS.length), so this
    // fallback never actually triggers at runtime.
    const stepKey = STEP_KEYS[stepIndex] ?? STEP_KEYS[0];
    const stepCustomFields = customFieldsByStep[stepKey] ?? [];
    const values = getValues("customFields") ?? {};
    let allValid = true;

    for (const field of stepCustomFields) {
      const path = `customFields.${field.key}` as const;
      if (!field.required || field.type === "toggle") {
        clearErrors(path as never);
        continue;
      }
      const value = values[field.key];
      const isEmpty =
        value === undefined || value === null || (typeof value === "string" && value.trim().length === 0);
      if (isEmpty) {
        setError(path as never, { type: "required", message: `${field.label} is required` });
        allValid = false;
      } else {
        clearErrors(path as never);
      }
    }

    return allValid;
  }

  async function goNext() {
    const fieldsToValidate = quoteStepFields[step];
    const valid = await trigger(fieldsToValidate as readonly (keyof QuoteFormValues)[]);
    const customValid = validateCustomFieldsForStep(step);
    if (valid && customValid) setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function onSubmit(values: QuoteFormValues) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          [HONEYPOT_FIELD_NAME]: honeypotValue,
          [FORM_TIMESTAMP_FIELD_NAME]: formRenderedAt,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit quote request");
      }

      const data = (await res.json()) as QuoteResult;
      setResult(data);
    } catch {
      setSubmitError(
        "Something went wrong submitting your request. Please try again, or call us directly."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div>
        <div ref={topAnchorRef} className="scroll-mt-24" />
        <QuoteSubmittedCard result={result} contact={contact} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div ref={topAnchorRef} className="scroll-mt-24" />
      <RouteStepper steps={STEP_LABELS} currentStep={step} />

      <form
        onSubmit={
          isLastStep
            ? handleSubmit(onSubmit)
            : (e) => {
                e.preventDefault();
                void goNext();
              }
        }
        className="flex flex-col gap-8"
      >
        {/* Honeypot — invisible to real visitors, most bots fill every field blindly. */}
        <div className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor="companyWebsite">Leave this field blank</label>
          <input
            id="companyWebsite"
            name="companyWebsite"
            type="text"
            value={honeypotValue}
            onChange={(e) => setHoneypotValue(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {step === 0 && (
          <StepPersonal
            register={register}
            errors={errors}
            fields={fieldsByStep.personal}
            customFields={customFieldsByStep.personal}
          />
        )}
        {step === 1 && (
          <StepGeneral
            register={register}
            errors={errors}
            control={control}
            fields={fieldsByStep["move-details"]}
            customFields={customFieldsByStep["move-details"]}
            propertyTypeOptions={propertyTypeOptions}
            crewOptions={crewOptions}
            officeSizeOptions={officeSizeOptions}
            bedroomOptions={bedroomOptions}
          />
        )}
        {step === 2 && (
          <LocationStepFields
            prefix="pickup"
            register={register}
            errors={errors}
            control={control}
            fields={fieldsByStep.collection}
            customFields={customFieldsByStep.collection}
          />
        )}
        {step === 3 && (
          <LocationStepFields
            prefix="drop"
            register={register}
            errors={errors}
            control={control}
            fields={fieldsByStep.delivery}
            customFields={customFieldsByStep.delivery}
          />
        )}
        {step === 4 && (
          <StepInventory
            register={register}
            errors={errors}
            control={control}
            fields={fieldsByStep.inventory}
            customFields={customFieldsByStep.inventory}
            packingTypeOptions={packingTypeOptions}
            inventoryOptions={inventoryOptions}
          />
        )}

        {submitError && <p className="text-sm font-medium text-danger">{submitError}</p>}

        <div className="flex items-center justify-between border-t border-ink/10 pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={goBack}
            disabled={step === 0}
            className={step === 0 ? "invisible" : ""}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>

          {isLastStep ? (
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit request
            </Button>
          ) : (
            <Button type="submit" size="lg">
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>

      <p className="text-center text-xs text-slate">
        Step {step + 1} of {STEP_LABELS.length} — no payment required
      </p>
    </div>
  );
}
