"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import {
  quoteFormSchema,
  quoteStepFields,
  type QuoteFormValues,
} from "@/application/dto/quote-schema";
import { RouteStepper } from "@/presentation/components/quote/route-stepper";
import { StepLocations } from "@/presentation/components/quote/step-locations";
import { StepInventory } from "@/presentation/components/quote/step-inventory";
import { StepExtras } from "@/presentation/components/quote/step-extras";
import { StepTiming } from "@/presentation/components/quote/step-timing";
import { StepContact } from "@/presentation/components/quote/step-contact";
import { PriceEstimateCard, type QuoteResult } from "@/presentation/components/quote/price-estimate-card";
import { Button } from "@/presentation/components/ui/button";

const STEP_LABELS = ["Locations", "Inventory", "Extras", "Timing", "Contact"];

const defaultValues: Partial<QuoteFormValues> = {
  pickup: {
    address: "",
    postcode: "",
    propertyType: "HOUSE",
    floor: 0,
    hasLift: false,
    parkingAvailable: true,
    parkingDistanceMeters: 0,
    narrowAccess: false,
  },
  drop: {
    address: "",
    postcode: "",
    propertyType: "HOUSE",
    floor: 0,
    hasLift: false,
    parkingAvailable: true,
    parkingDistanceMeters: 0,
    narrowAccess: false,
  },
  distanceMiles: undefined,
  propertySize: "TWO_BED",
  boxCount: 0,
  needsDisassembly: false,
  hasPets: false,
  packingOption: "NONE",
  needsStorage: false,
  storageWeeks: 0,
  needsInsuranceCover: false,
  needsCleaning: false,
  needsRubbishRemoval: false,
  flexibleDate: false,
  preferredTimeWindow: "FLEXIBLE",
};

export function QuoteWizard({ contact }: { contact: { phone: string; email: string } }) {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuoteResult | null>(null);

  const {
    register,
    watch,
    control,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues,
    mode: "onTouched",
  });

  const watchedValues = useWatch({ control });

  const isLastStep = step === STEP_LABELS.length - 1;

  async function goNext() {
    const fieldsToValidate = quoteStepFields[step];
    const valid = await trigger(fieldsToValidate as readonly (keyof QuoteFormValues)[]);
    if (valid) setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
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
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        throw new Error("Failed to generate quote");
      }

      const data = (await res.json()) as QuoteResult;
      setResult(data);
    } catch {
      setSubmitError(
        "Something went wrong generating your quote. Please try again, or call us directly."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <PriceEstimateCard result={result} contact={contact} />;
  }

  return (
    <div className="flex flex-col gap-8">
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
        {step === 0 && <StepLocations register={register} errors={errors} />}
        {step === 1 && <StepInventory register={register} errors={errors} />}
        {step === 2 && <StepExtras register={register} watch={watch} errors={errors} />}
        {step === 3 && <StepTiming register={register} />}
        {step === 4 && (
          <StepContact register={register} errors={errors} values={watchedValues} />
        )}

        {submitError && (
          <p className="text-sm font-medium text-danger">{submitError}</p>
        )}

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
              Get my price
            </Button>
          ) : (
            <Button type="submit" size="lg">
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>

      <p className="text-center text-xs text-slate">
        Step {step + 1} of {STEP_LABELS.length} — no payment required to get a quote
      </p>
    </div>
  );
}
