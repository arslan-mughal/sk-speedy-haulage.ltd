import type { Metadata } from "next";
import { getPricingRates } from "@/infrastructure/repositories/pricing-settings-repository";
import { PricingForm } from "@/presentation/components/admin/pricing-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing",
  robots: { index: false, follow: false },
};

export default async function AdminPricingPage() {
  const rates = await getPricingRates();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Pricing</h1>
        <p className="mt-1 text-sm text-slate">
          Every rate the quote wizard uses to calculate a price, plus VAT. Changes apply to the
          next quote submitted — existing quotes keep the price they were given.
        </p>
      </div>

      <PricingForm initialRates={rates} />
    </div>
  );
}
