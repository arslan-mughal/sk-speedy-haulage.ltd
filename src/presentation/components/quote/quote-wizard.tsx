"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import {
  quoteFormSchema,
  quoteStepFields,
  type QuoteFormValues,
} from "@/application/dto/quote-schema";
import { RouteStepper } from "@/presentation/components/quote/route-stepper";
import { StepPersonal } from "@/presentation/components/quote/step-personal";
import { StepGeneral } from "@/presentation/components/quote/step-general";
import { LocationStepFields } from "@/presentation/components/quote/location-step-fields";
import { StepInventory } from "@/presentation/components/quote/step-inventory";
import {
  QuoteSubmittedCard,
  type QuoteResult,
} from "@/presentation/components/quote/quote-submitted-card";
import { Button } from "@/presentation/components/ui/button";

const STEP_LABELS = ["Personal Info", "Move Details", "Collection", "Delivery", "Inventory"];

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
};

interface ContactInfo {
  phone: string;
  email: string;
  whatsappNumber?: string;
}

export function QuoteWizard({ contact }: { contact: ContactInfo }) {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuoteResult | null>(null);

  const {
    register,
    control,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues,
    mode: "onTouched",
  });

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
    return <QuoteSubmittedCard result={result} contact={contact} />;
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
        {step === 0 && <StepPersonal register={register} errors={errors} />}
        {step === 1 && <StepGeneral register={register} errors={errors} control={control} />}
        {step === 2 && (
          <LocationStepFields prefix="pickup" register={register} errors={errors} control={control} />
        )}
        {step === 3 && (
          <LocationStepFields
            prefix="drop"
            register={register}
            errors={errors}
            control={control}
            showRouteDistance
          />
        )}
        {step === 4 && <StepInventory register={register} errors={errors} control={control} />}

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
