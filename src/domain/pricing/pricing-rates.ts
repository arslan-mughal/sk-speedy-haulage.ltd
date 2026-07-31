import type { PropertySize } from "@/domain/entities/quote-request";

/**
 * Every rate that affects the quoted price, plus VAT. This is the shape
 * stored in the database (see PricingSettings in schema.prisma) and edited
 * from /admin/pricing — nothing in here is a code-level constant anymore.
 *
 * Crew size and vehicle-size heuristics are DB-backed too (see
 * baseCrewSize / sizeVolumeUnits below) — but the vehicle tier breakpoints
 * (what box count triggers "needs a 7.5T lorry") stay as fixed constants in
 * pricing-engine.ts, since those map to actual vehicle capacity rather than
 * a business pricing decision.
 *
 * All money fields are in pence, to avoid floating-point rounding issues —
 * the admin form converts to/from pounds for display.
 */
export interface PricingRates {
  baseCalloutFeePence: Record<PropertySize, number>;
  includedBoxes: Record<PropertySize, number>;

  freeMiles: number;
  pencePerExtraMile: number;
  longHaulThresholdMiles: number;
  longHaulSurchargePence: number;

  pencePerExtraBox: number;
  pencePerFloorNoLift: number;
  pencePerFloorWithLift: number;
  maxChargedFloors: number;

  noParkingSurchargePence: number;
  freeParkingDistanceMeters: number;
  pencePerExtraParkingMeter: number;
  maxParkingDistanceSurchargePence: number;
  narrowAccessSurchargePence: number;

  disassemblyFeePence: number;
  pencePerBoxPacked: number;
  materialsOnlyFeePence: number;
  penceStoragePerWeek: number;
  insuranceUpgradeFeePence: number;
  cleaningAddonFeePence: number;
  rubbishRemovalFeePence: number;

  /** Standard crew for a job of this size before any access/volume add extra hands */
  baseCrewSize: Record<PropertySize, number>;
  /** Charged per person beyond baseCrewSize when disassembly, stairs, or narrow access need more hands */
  pencePerExtraCrewMember: number;
  /** Hard cap on recommended (and charged) crew size, regardless of how many factors stack up */
  maxCrewSize: number;

  /** Relative volume estimate per property size, used only to pick a van/lorry size */
  sizeVolumeUnits: Record<PropertySize, number>;
  /** Charged when the job's volume needs a 7.5T lorry or multiple vans */
  largeVehicleSurchargePence: number;

  /** Percentage, e.g. 8 for 8% — applied when the move date falls on Sat/Sun */
  weekendMoveSurchargeRate: number;
  /** Percentage, e.g. 5 for 5% — applied when the customer's date is flexible */
  flexibleDateDiscountRate: number;

  /** Percentage, e.g. 92 for 92% of the calculated price as the low end */
  lowEstimatePercent: number;
  /** Percentage, e.g. 115 for 115% of the calculated price as the high end */
  highEstimatePercent: number;
  /** Round the final low/high range to the nearest this-many pence */
  roundToNearestPence: number;

  vatEnabled: boolean;
  /** Percentage, e.g. 20 for the UK standard rate */
  vatRatePercent: number;
}

export const DEFAULT_PRICING_RATES: PricingRates = {
  baseCalloutFeePence: {
    STUDIO: 12900,
    ONE_BED: 17900,
    TWO_BED: 24900,
    THREE_BED: 32900,
    FOUR_PLUS_BED: 42900,
    OFFICE_SMALL: 24900,
    OFFICE_LARGE: 44900,
  },
  includedBoxes: {
    STUDIO: 15,
    ONE_BED: 25,
    TWO_BED: 40,
    THREE_BED: 60,
    FOUR_PLUS_BED: 90,
    OFFICE_SMALL: 30,
    OFFICE_LARGE: 80,
  },

  freeMiles: 10,
  pencePerExtraMile: 110,
  longHaulThresholdMiles: 150,
  longHaulSurchargePence: 15000,

  pencePerExtraBox: 90,
  pencePerFloorNoLift: 1500,
  pencePerFloorWithLift: 500,
  maxChargedFloors: 10,

  noParkingSurchargePence: 4000,
  freeParkingDistanceMeters: 20,
  pencePerExtraParkingMeter: 50,
  maxParkingDistanceSurchargePence: 12000,
  narrowAccessSurchargePence: 3500,

  disassemblyFeePence: 4500,
  pencePerBoxPacked: 600,
  materialsOnlyFeePence: 2500,
  penceStoragePerWeek: 2200,
  insuranceUpgradeFeePence: 3500,
  cleaningAddonFeePence: 12000,
  rubbishRemovalFeePence: 6500,

  baseCrewSize: {
    STUDIO: 2,
    ONE_BED: 2,
    TWO_BED: 2,
    THREE_BED: 3,
    FOUR_PLUS_BED: 3,
    OFFICE_SMALL: 2,
    OFFICE_LARGE: 4,
  },
  pencePerExtraCrewMember: 4000,
  maxCrewSize: 5,

  sizeVolumeUnits: {
    STUDIO: 18,
    ONE_BED: 32,
    TWO_BED: 55,
    THREE_BED: 85,
    FOUR_PLUS_BED: 130,
    OFFICE_SMALL: 45,
    OFFICE_LARGE: 150,
  },
  largeVehicleSurchargePence: 8000,

  weekendMoveSurchargeRate: 8,
  flexibleDateDiscountRate: 5,

  lowEstimatePercent: 92,
  highEstimatePercent: 115,
  roundToNearestPence: 500,

  vatEnabled: true,
  vatRatePercent: 20,
};
