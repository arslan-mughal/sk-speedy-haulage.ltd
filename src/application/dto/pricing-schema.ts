import { z } from "zod";
import { PROPERTY_SIZES } from "@/domain/entities/quote-request";

const propertySizeRecord = z.record(z.enum(PROPERTY_SIZES), z.number().min(0));

// All "*Pounds" fields are money, entered as pounds (e.g. 129.00) and
// converted to pence when saved — see ratesToFormValues / formValuesToRates
// in pricing-form.tsx. Everything else (miles, meters, box counts,
// percentages) is unit-for-unit the same as the domain PricingRates shape.
export const pricingFormSchema = z.object({
  baseCalloutFeePounds: propertySizeRecord,
  includedBoxes: propertySizeRecord,

  freeMiles: z.number().min(0),
  perExtraMilePounds: z.number().min(0),
  longHaulThresholdMiles: z.number().min(0),
  longHaulSurchargePounds: z.number().min(0),

  perExtraBoxPounds: z.number().min(0),
  perFloorNoLiftPounds: z.number().min(0),
  perFloorWithLiftPounds: z.number().min(0),
  maxChargedFloors: z.number().min(0),

  noParkingSurchargePounds: z.number().min(0),
  freeParkingDistanceMeters: z.number().min(0),
  perExtraParkingMeterPounds: z.number().min(0),
  maxParkingDistanceSurchargePounds: z.number().min(0),
  narrowAccessSurchargePounds: z.number().min(0),

  disassemblyFeePounds: z.number().min(0),
  perBoxPackedPounds: z.number().min(0),
  materialsOnlyFeePounds: z.number().min(0),
  storagePerWeekPounds: z.number().min(0),
  insuranceUpgradeFeePounds: z.number().min(0),
  cleaningAddonFeePounds: z.number().min(0),
  rubbishRemovalFeePounds: z.number().min(0),

  baseCrewSize: propertySizeRecord,
  perExtraCrewMemberPounds: z.number().min(0),
  maxCrewSize: z.number().min(1).max(20),

  sizeVolumeUnits: propertySizeRecord,
  largeVehicleSurchargePounds: z.number().min(0),

  weekendMoveSurchargeRate: z.number().min(0).max(100),
  flexibleDateDiscountRate: z.number().min(0).max(100),

  lowEstimatePercent: z.number().min(1).max(200),
  highEstimatePercent: z.number().min(1).max(300),
  roundToNearestPounds: z.number().min(0.01),

  vatEnabled: z.boolean(),
  vatRatePercent: z.number().min(0).max(100),
});

export type PricingFormValues = z.infer<typeof pricingFormSchema>;
