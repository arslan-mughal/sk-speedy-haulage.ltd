import { NextResponse } from "next/server";
import { z } from "zod";
import { PROPERTY_SIZES } from "@/domain/entities/quote-request";
import { pricingSettingsRepository } from "@/infrastructure/repositories/pricing-settings-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const rates = await pricingSettingsRepository.get();
  return NextResponse.json(rates);
}

const sizeRecordSchema = z.record(z.enum(PROPERTY_SIZES), z.number().min(0));

const pricingRatesSchema = z.object({
  baseCalloutFeePence: sizeRecordSchema,
  includedBoxes: sizeRecordSchema,

  freeMiles: z.number().min(0),
  pencePerExtraMile: z.number().min(0),
  longHaulThresholdMiles: z.number().min(0),
  longHaulSurchargePence: z.number().min(0),

  pencePerExtraBox: z.number().min(0),
  pencePerFloorNoLift: z.number().min(0),
  pencePerFloorWithLift: z.number().min(0),
  maxChargedFloors: z.number().min(0),

  noParkingSurchargePence: z.number().min(0),
  freeParkingDistanceMeters: z.number().min(0),
  pencePerExtraParkingMeter: z.number().min(0),
  maxParkingDistanceSurchargePence: z.number().min(0),
  narrowAccessSurchargePence: z.number().min(0),

  disassemblyFeePence: z.number().min(0),
  pencePerBoxPacked: z.number().min(0),
  materialsOnlyFeePence: z.number().min(0),
  penceStoragePerWeek: z.number().min(0),
  insuranceUpgradeFeePence: z.number().min(0),
  cleaningAddonFeePence: z.number().min(0),
  rubbishRemovalFeePence: z.number().min(0),

  baseCrewSize: sizeRecordSchema,
  pencePerExtraCrewMember: z.number().min(0),
  maxCrewSize: z.number().min(1).max(20),

  sizeVolumeUnits: sizeRecordSchema,
  largeVehicleSurchargePence: z.number().min(0),

  weekendMoveSurchargeRate: z.number().min(0).max(100),
  flexibleDateDiscountRate: z.number().min(0).max(100),

  lowEstimatePercent: z.number().min(1).max(200),
  highEstimatePercent: z.number().min(1).max(300),
  roundToNearestPence: z.number().min(1),

  vatEnabled: z.boolean(),
  vatRatePercent: z.number().min(0).max(100),
});

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = pricingRatesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid pricing rates", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const updated = await pricingSettingsRepository.update(parsed.data);
  return NextResponse.json(updated);
}
