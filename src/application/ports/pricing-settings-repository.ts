import type { PricingRates } from "@/domain/pricing/pricing-rates";

export interface PricingSettingsRepository {
  /** Returns the current rates, seeding sensible defaults on first read. */
  get(): Promise<PricingRates>;
  update(data: PricingRates): Promise<PricingRates>;
}
