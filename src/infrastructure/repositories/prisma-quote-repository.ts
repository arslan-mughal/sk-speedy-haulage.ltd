import { prisma } from "@/infrastructure/db/prisma";
import type {
  QuoteRepository,
  SaveQuoteRequestArgs,
  ListQuotesArgs,
  ListQuotesResult,
} from "@/application/ports/quote-repository";
import { QUOTE_STATUSES } from "@/domain/entities/quote-request";
import type { QuoteRequestRecord, QuoteStatus } from "@/domain/entities/quote-request";
import type { Prisma, QuoteRequest as PrismaQuoteRequest } from "@prisma/client";

// The domain's string-literal unions use the exact same values as the Prisma
// enums, so the cast is safe and there's no runtime mapping table to keep
// in sync — see src/domain/entities/quote-request.ts for the source of truth.

function toRecord(row: PrismaQuoteRequest): QuoteRequestRecord {
  return {
    id: row.id,
    reference: row.reference,
    status: row.status as QuoteStatus,
    createdAt: row.createdAt.toISOString(),

    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    notes: row.notes ?? undefined,

    moveDate: row.moveDate ? row.moveDate.toISOString() : undefined,
    flexibleDate: row.flexibleDate,
    preferredTimeWindow: row.preferredTimeWindow,

    pickup: {
      address: row.pickupAddress,
      postcode: row.pickupPostcode,
      propertyType: row.pickupPropertyType,
      floor: row.pickupFloor,
      hasLift: row.pickupHasLift,
      parkingAvailable: row.pickupParkingAvailable,
      parkingDistanceMeters: row.pickupParkingDistanceMeters,
      narrowAccess: row.pickupNarrowAccess,
    },
    drop: {
      address: row.dropAddress,
      postcode: row.dropPostcode,
      propertyType: row.dropPropertyType,
      floor: row.dropFloor,
      hasLift: row.dropHasLift,
      parkingAvailable: row.dropParkingAvailable,
      parkingDistanceMeters: row.dropParkingDistanceMeters,
      narrowAccess: row.dropNarrowAccess,
    },
    distanceMiles: row.distanceMiles,

    propertySize: row.propertySize,
    boxCount: row.boxCount,
    needsDisassembly: row.needsDisassembly,
    largeItems: row.largeItems ?? undefined,
    hasPets: row.hasPets,

    packingOption: row.packingOption,
    needsStorage: row.needsStorage,
    storageWeeks: row.storageWeeks,
    needsInsuranceCover: row.needsInsuranceCover,
    highValueItemsNote: row.highValueItemsNote ?? undefined,
    needsCleaning: row.needsCleaning,
    needsRubbishRemoval: row.needsRubbishRemoval,

    vehicleRecommendation: row.vehicleRecommendation,
    crewSize: row.crewSize,
    estimatedPriceLowPence: row.estimatedPriceLowPence,
    estimatedPriceHighPence: row.estimatedPriceHighPence,
    vatEnabled: row.vatEnabled,
    vatRatePercent: row.vatRatePercent,
    breakdown: [],
  };
}

export class PrismaQuoteRepository implements QuoteRepository {
  async save({ input, estimate, reference }: SaveQuoteRequestArgs): Promise<QuoteRequestRecord> {
    const row = await prisma.quoteRequest.create({
      data: {
        reference,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        notes: input.notes,

        moveDate: input.moveDate ? new Date(input.moveDate) : undefined,
        flexibleDate: input.flexibleDate,
        preferredTimeWindow: input.preferredTimeWindow,

        pickupAddress: input.pickup.address,
        pickupPostcode: input.pickup.postcode,
        pickupPropertyType: input.pickup.propertyType,
        pickupFloor: input.pickup.floor,
        pickupHasLift: input.pickup.hasLift,
        pickupParkingAvailable: input.pickup.parkingAvailable,
        pickupParkingDistanceMeters: input.pickup.parkingDistanceMeters,
        pickupNarrowAccess: input.pickup.narrowAccess,

        dropAddress: input.drop.address,
        dropPostcode: input.drop.postcode,
        dropPropertyType: input.drop.propertyType,
        dropFloor: input.drop.floor,
        dropHasLift: input.drop.hasLift,
        dropParkingAvailable: input.drop.parkingAvailable,
        dropParkingDistanceMeters: input.drop.parkingDistanceMeters,
        dropNarrowAccess: input.drop.narrowAccess,

        distanceMiles: input.distanceMiles,

        propertySize: input.propertySize,
        boxCount: input.boxCount,
        needsDisassembly: input.needsDisassembly,
        largeItems: input.largeItems,
        hasPets: input.hasPets,

        packingOption: input.packingOption,
        needsStorage: input.needsStorage,
        storageWeeks: input.storageWeeks,
        needsInsuranceCover: input.needsInsuranceCover,
        highValueItemsNote: input.highValueItemsNote,
        needsCleaning: input.needsCleaning,
        needsRubbishRemoval: input.needsRubbishRemoval,

        vehicleRecommendation: estimate.vehicleRecommendation,
        crewSize: estimate.crewSize,
        estimatedPriceLowPence: estimate.estimatedPriceLowPence,
        estimatedPriceHighPence: estimate.estimatedPriceHighPence,
        vatEnabled: estimate.vatEnabled,
        vatRatePercent: estimate.vatRatePercent,
      },
    });

    return { ...toRecord(row), breakdown: estimate.breakdown };
  }

  async list({ status, page, pageSize }: ListQuotesArgs): Promise<ListQuotesResult> {
    const where: Prisma.QuoteRequestWhereInput = status ? { status } : {};

    const [rows, total] = await Promise.all([
      prisma.quoteRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.quoteRequest.count({ where }),
    ]);

    return { records: rows.map(toRecord), total };
  }

  async updateStatus(id: string, status: QuoteStatus): Promise<QuoteRequestRecord> {
    const row = await prisma.quoteRequest.update({ where: { id }, data: { status } });
    return toRecord(row);
  }

  async countByStatus(): Promise<Record<QuoteStatus, number>> {
    const rows = await prisma.quoteRequest.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    // seed every status with 0 so the dashboard can render a full breakdown
    // even when a status has no rows yet
    const counts = Object.fromEntries(
      QUOTE_STATUSES.map((s) => [s, 0])
    ) as Record<QuoteStatus, number>;

    for (const row of rows) counts[row.status as QuoteStatus] = row._count.status;

    return counts;
  }
}
