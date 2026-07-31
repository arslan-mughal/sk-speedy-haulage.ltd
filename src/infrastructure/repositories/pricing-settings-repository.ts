import { cache } from "react";
import { prisma } from "@/infrastructure/db/prisma";
import type { PricingSettingsRepository } from "@/application/ports/pricing-settings-repository";
import type { PricingRates } from "@/domain/pricing/pricing-rates";
import { DEFAULT_PRICING_RATES } from "@/domain/pricing/pricing-rates";
import type { Prisma } from "@prisma/client";

const SETTINGS_ID = "singleton";

/**
 * Fills in any fields missing from a stored rates row with current defaults.
 * The rates blob evolves over time (new fields get added, like crew/vehicle
 * pricing did after the first release) — this keeps older rows working
 * without a data migration, while preserving every value an admin has
 * already customised.
 */
function mergeWithDefaults(stored: Partial<PricingRates>): PricingRates {
  return {
    ...DEFAULT_PRICING_RATES,
    ...stored,
    baseCalloutFeePence: {
      ...DEFAULT_PRICING_RATES.baseCalloutFeePence,
      ...stored.baseCalloutFeePence,
    },
    includedBoxes: { ...DEFAULT_PRICING_RATES.includedBoxes, ...stored.includedBoxes },
    baseCrewSize: { ...DEFAULT_PRICING_RATES.baseCrewSize, ...stored.baseCrewSize },
    sizeVolumeUnits: { ...DEFAULT_PRICING_RATES.sizeVolumeUnits, ...stored.sizeVolumeUnits },
  };
}

export class PrismaPricingSettingsRepository implements PricingSettingsRepository {
  async get(): Promise<PricingRates> {
    const existing = await prisma.pricingSettings.findUnique({ where: { id: SETTINGS_ID } });
    if (existing) return mergeWithDefaults(existing.rates as unknown as Partial<PricingRates>);

    const created = await prisma.pricingSettings.create({
      data: {
        id: SETTINGS_ID,
        rates: DEFAULT_PRICING_RATES as unknown as Prisma.InputJsonValue,
      },
    });
    return created.rates as unknown as PricingRates;
  }

  async update(data: PricingRates): Promise<PricingRates> {
    const row = await prisma.pricingSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID, rates: data as unknown as Prisma.InputJsonValue },
      update: { rates: data as unknown as Prisma.InputJsonValue },
    });
    return row.rates as unknown as PricingRates;
  }
}

const repository = new PrismaPricingSettingsRepository();

/**
 * Cached per-request (React's cache()) so the quote API route and any admin
 * page that needs current rates can call this directly without duplicate
 * database round trips in the same request.
 */
export const getPricingRates = cache(async (): Promise<PricingRates> => {
  return repository.get();
});

export { repository as pricingSettingsRepository };
