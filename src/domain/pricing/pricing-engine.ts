import type {
  LocationDetails,
  QuoteEstimate,
  QuoteLineItem,
  QuoteRequestInput,
} from "@/domain/entities/quote-request";
import type { PricingRates } from "@/domain/pricing/pricing-rates";

// Vehicle tier breakpoints are fixed — they map to actual vehicle capacity,
// not a business pricing decision, so they're not part of the editable
// rates. The volume estimate that gets compared against them (rates.sizeVolumeUnits)
// IS editable, since "how much stuff is a typical 2-bed" is a judgment call.
const SMALL_VAN_MAX_UNITS = 30;
const MEDIUM_VAN_MAX_UNITS = 70;
const LUTON_VAN_MAX_UNITS = 140;
const LORRY_MAX_UNITS = 220;

function locationSurcharge(
  location: LocationDetails,
  label: string,
  rates: PricingRates
): QuoteLineItem[] {
  const items: QuoteLineItem[] = [];

  const chargedFloors = Math.min(location.floor, rates.maxChargedFloors);
  if (chargedFloors > 0) {
    const perFloor = location.hasLift
      ? rates.pencePerFloorWithLift
      : rates.pencePerFloorNoLift;
    items.push({
      label: `${label}: ${chargedFloors} floor${chargedFloors > 1 ? "s" : ""}${
        location.hasLift ? " (lift available)" : " (stairs only)"
      }`,
      amountPence: chargedFloors * perFloor,
    });
  }

  if (!location.parkingAvailable) {
    items.push({
      label: `${label}: no parking at the property — permit/suspension may be needed`,
      amountPence: rates.noParkingSurchargePence,
    });
  } else if (location.parkingDistanceMeters > rates.freeParkingDistanceMeters) {
    const extraMeters = location.parkingDistanceMeters - rates.freeParkingDistanceMeters;
    const amount = Math.min(
      extraMeters * rates.pencePerExtraParkingMeter,
      rates.maxParkingDistanceSurchargePence
    );
    items.push({
      label: `${label}: ${extraMeters}m extra carry from parking`,
      amountPence: amount,
    });
  }

  if (location.narrowAccess) {
    items.push({
      label: `${label}: narrow street or restricted vehicle access`,
      amountPence: rates.narrowAccessSurchargePence,
    });
  }

  return items;
}

interface VehicleTier {
  name: string;
  isLargeVehicle: boolean;
}

function getVehicleTier(input: QuoteRequestInput, rates: PricingRates): VehicleTier {
  const units = rates.sizeVolumeUnits[input.propertySize] + input.boxCount * 0.6;

  if (units <= SMALL_VAN_MAX_UNITS) return { name: "Small panel van (SWB)", isLargeVehicle: false };
  if (units <= MEDIUM_VAN_MAX_UNITS)
    return { name: "Medium wheelbase van (MWB)", isLargeVehicle: false };
  if (units <= LUTON_VAN_MAX_UNITS)
    return { name: "Luton van, 3.5T, tail-lift", isLargeVehicle: false };
  if (units <= LORRY_MAX_UNITS) return { name: "7.5T box lorry", isLargeVehicle: true };
  return { name: "Two 3.5T Luton vans with two crews", isLargeVehicle: true };
}

function recommendCrewSize(input: QuoteRequestInput, rates: PricingRates): number {
  let crew = rates.baseCrewSize[input.propertySize];

  const included = rates.includedBoxes[input.propertySize];
  if (input.boxCount > included * 1.5) crew += 1;
  if (input.needsDisassembly) crew += 1;

  const heavyAccess = [input.pickup, input.drop].some(
    (loc) => loc.floor >= 2 && !loc.hasLift
  );
  if (heavyAccess) crew += 1;

  const narrowAccess = [input.pickup, input.drop].some((loc) => loc.narrowAccess);
  if (narrowAccess) crew += 1;

  return Math.min(crew, rates.maxCrewSize);
}

/**
 * Calculates a transparent, line-itemised estimate from the form input.
 * Pure function — no database or network access, rates are injected rather
 * than imported — so it's trivial to test and safe to call from both the
 * API route and, later, a pricing preview inside the wizard itself.
 */
export function calculateQuote(input: QuoteRequestInput, rates: PricingRates): QuoteEstimate {
  const breakdown: QuoteLineItem[] = [];

  breakdown.push({
    label: "Base callout & labour",
    amountPence: rates.baseCalloutFeePence[input.propertySize],
  });

  const extraMiles = Math.max(0, input.distanceMiles - rates.freeMiles);
  if (extraMiles > 0) {
    breakdown.push({
      label: `Distance: ${extraMiles.toFixed(0)} miles beyond the first ${rates.freeMiles}`,
      amountPence: Math.round(extraMiles * rates.pencePerExtraMile),
    });
  }
  if (input.distanceMiles >= rates.longHaulThresholdMiles) {
    breakdown.push({
      label: "Long-distance move surcharge",
      amountPence: rates.longHaulSurchargePence,
    });
  }

  const included = rates.includedBoxes[input.propertySize];
  const extraBoxes = Math.max(0, input.boxCount - included);
  if (extraBoxes > 0) {
    breakdown.push({
      label: `${extraBoxes} boxes above the typical allowance for this property size`,
      amountPence: extraBoxes * rates.pencePerExtraBox,
    });
  }

  const crewSize = recommendCrewSize(input, rates);
  const baseCrew = rates.baseCrewSize[input.propertySize];
  const extraCrew = Math.max(0, crewSize - baseCrew);
  if (extraCrew > 0) {
    breakdown.push({
      label: `${extraCrew} extra crew member${extraCrew > 1 ? "s" : ""} for this job`,
      amountPence: extraCrew * rates.pencePerExtraCrewMember,
    });
  }

  const vehicleTier = getVehicleTier(input, rates);
  if (vehicleTier.isLargeVehicle) {
    breakdown.push({
      label: "Large vehicle (7.5T lorry or multiple vans)",
      amountPence: rates.largeVehicleSurchargePence,
    });
  }

  breakdown.push(...locationSurcharge(input.pickup, "Pickup", rates));
  breakdown.push(...locationSurcharge(input.drop, "Drop-off", rates));

  if (input.needsDisassembly) {
    breakdown.push({
      label: "Furniture disassembly & reassembly",
      amountPence: rates.disassemblyFeePence,
    });
  }

  if (input.packingOption === "FULL_PACK") {
    breakdown.push({
      label: `Professional packing (${input.boxCount} boxes)`,
      amountPence: input.boxCount * rates.pencePerBoxPacked,
    });
  } else if (input.packingOption === "MATERIALS_ONLY") {
    breakdown.push({
      label: "Packing materials delivered (boxes, tape, wrap)",
      amountPence: rates.materialsOnlyFeePence,
    });
  }

  if (input.needsStorage && input.storageWeeks > 0) {
    breakdown.push({
      label: `Storage: ${input.storageWeeks} week${input.storageWeeks > 1 ? "s" : ""}`,
      amountPence: input.storageWeeks * rates.penceStoragePerWeek,
    });
  }

  if (input.needsInsuranceCover) {
    breakdown.push({
      label: "Enhanced goods-in-transit cover",
      amountPence: rates.insuranceUpgradeFeePence,
    });
  }

  if (input.needsCleaning) {
    breakdown.push({
      label: "End-of-tenancy cleaning add-on",
      amountPence: rates.cleaningAddonFeePence,
    });
  }

  if (input.needsRubbishRemoval) {
    breakdown.push({
      label: "Unwanted item / rubbish removal",
      amountPence: rates.rubbishRemovalFeePence,
    });
  }

  if (input.moveDate) {
    const day = new Date(input.moveDate).getUTCDay(); // 0 = Sunday, 6 = Saturday
    if (day === 0 || day === 6) {
      const weekendSurcharge = Math.round(
        breakdown.reduce((sum, item) => sum + item.amountPence, 0) *
          (rates.weekendMoveSurchargeRate / 100)
      );
      breakdown.push({ label: "Weekend moving date surcharge", amountPence: weekendSurcharge });
    }
  }

  let subtotal = breakdown.reduce((sum, item) => sum + item.amountPence, 0);

  if (input.flexibleDate) {
    const discount = -Math.round(subtotal * (rates.flexibleDateDiscountRate / 100));
    breakdown.push({ label: "Flexible moving date discount", amountPence: discount });
    subtotal += discount;
  }

  if (rates.vatEnabled) {
    const vatAmount = Math.round(subtotal * (rates.vatRatePercent / 100));
    breakdown.push({ label: `VAT (${rates.vatRatePercent}%)`, amountPence: vatAmount });
    subtotal += vatAmount;
  }

  const roundTo = rates.roundToNearestPence;
  const low = Math.round((subtotal * (rates.lowEstimatePercent / 100)) / roundTo) * roundTo;
  const high = Math.round((subtotal * (rates.highEstimatePercent / 100)) / roundTo) * roundTo;

  return {
    vehicleRecommendation: vehicleTier.name,
    crewSize,
    estimatedPriceLowPence: Math.max(low, rates.baseCalloutFeePence[input.propertySize]),
    estimatedPriceHighPence: Math.max(high, low),
    breakdown,
    vatEnabled: rates.vatEnabled,
    vatRatePercent: rates.vatRatePercent,
  };
}
