import { prisma } from "@/infrastructure/db/prisma";
import type {
  QuoteRepository,
  SaveQuoteRequestArgs,
  ListQuotesArgs,
  ListQuotesResult,
} from "@/application/ports/quote-repository";
import { QUOTE_STATUSES } from "@/domain/entities/quote-request";
import type {
  QuoteRequestRecord,
  QuoteStatus,
  InventoryItems,
} from "@/domain/entities/quote-request";
import type { Prisma } from "@prisma/client";

// The domain's string-literal unions use the exact same values as the Prisma
// enums, so the cast is safe and there's no runtime mapping table to keep
// in sync — see src/domain/entities/quote-request.ts for the source of truth.

const include = {
  jobSheet: { select: { id: true, jobNumber: true, status: true } },
} satisfies Prisma.QuoteRequestInclude;

type QuoteRequestWithRelations = Prisma.QuoteRequestGetPayload<{ include: typeof include }>;

function toRecord(row: QuoteRequestWithRelations): QuoteRequestRecord {
  return {
    id: row.id,
    reference: row.reference,
    status: row.status as QuoteStatus,
    createdAt: row.createdAt.toISOString(),

    fullName: row.fullName,
    email: row.email,
    phone: row.phone,

    moveDate: row.moveDate ? row.moveDate.toISOString() : undefined,
    propertyType: row.propertyType,
    crewSize: row.crewSize ?? "",
    crewSizeLabel: row.crewSizeLabel ?? "",

    house:
      row.propertyType === "HOUSE"
        ? {
            bedrooms: row.houseBedrooms ?? 0,
            floors: row.houseFloors ?? 1,
            hasGarage: row.hasGarage,
            hasGarden: row.hasGarden,
          }
        : undefined,
    flat:
      row.propertyType === "FLAT"
        ? {
            bedrooms: row.flatBedrooms ?? 0,
            hasBalcony: row.hasBalcony,
          }
        : undefined,
    office:
      row.propertyType === "OFFICE"
        ? {
            size: row.officeSize ?? "",
            sizeLabel: row.officeSizeLabel ?? row.officeSize ?? "",
            deskCount: row.deskCount ?? 0,
            hasItEquipment: row.hasItEquipment,
            hasMeetingRoom: row.hasMeetingRoom,
          }
        : undefined,

    pickup: {
      address: row.pickupAddress,
      postcode: row.pickupPostcode,
      floor: row.pickupFloor,
      hasLift: row.pickupHasLift,
      parkingAvailable: row.pickupParkingAvailable,
      parkingDistanceMeters: row.pickupParkingDistanceMeters ?? undefined,
    },
    drop: {
      address: row.dropAddress,
      postcode: row.dropPostcode,
      floor: row.dropFloor,
      hasLift: row.dropHasLift,
      parkingAvailable: row.dropParkingAvailable,
      parkingDistanceMeters: row.dropParkingDistanceMeters ?? undefined,
    },
    approxDistanceMiles: row.approxDistanceMiles ?? 0,

    inventoryItems: (row.inventoryItems as InventoryItems | null) ?? {},
    boxesEstimate: row.boxesEstimate ?? undefined,

    needsDisassembly: row.needsDisassembly,
    itemsForAssembly: row.itemsForAssembly ?? undefined,

    packingService: row.packingService,
    packingType: row.packingType ?? undefined,
    packingTypeLabel: row.packingTypeLabel ?? undefined,

    hasFragileItems: row.hasFragileItems,
    fragileDetails: row.fragileDetails ?? undefined,

    notes: row.notes ?? undefined,

    customFields: (row.customFieldValues as Record<string, string | number | boolean> | null) ?? undefined,

    jobSheet: row.jobSheet
      ? { id: row.jobSheet.id, jobNumber: row.jobSheet.jobNumber, status: row.jobSheet.status }
      : undefined,
  };
}

export class PrismaQuoteRepository implements QuoteRepository {
  async save({ input, reference }: SaveQuoteRequestArgs): Promise<QuoteRequestRecord> {
    const row = await prisma.quoteRequest.create({
      data: {
        reference,
        fullName: input.fullName ?? '',
        email: input.email ?? '',
        phone: input.phone ?? '',

        moveDate: input.moveDate ? new Date(input.moveDate) : undefined,
        propertyType: input.propertyType,
        crewSize: input.crewSize,
        crewSizeLabel: input.crewSizeLabel,

        houseBedrooms: input.house?.bedrooms,
        houseFloors: input.house?.floors,
        hasGarage: input.house?.hasGarage ?? false,
        hasGarden: input.house?.hasGarden ?? false,

        flatBedrooms: input.flat?.bedrooms,
        hasBalcony: input.flat?.hasBalcony ?? false,

        officeSize: input.office?.size,
        officeSizeLabel: input.office?.sizeLabel,
        deskCount: input.office?.deskCount,
        hasItEquipment: input.office?.hasItEquipment ?? false,
        hasMeetingRoom: input.office?.hasMeetingRoom ?? false,

        pickupAddress: input.pickup.address  ?? '',
        pickupPostcode: input.pickup.postcode  ?? '',
        pickupFloor: input.pickup.floor,
        pickupHasLift: input.pickup.hasLift,
        pickupParkingAvailable: input.pickup.parkingAvailable,
        pickupParkingDistanceMeters: input.pickup.parkingDistanceMeters,

        dropAddress: input.drop.address ?? '',
        dropPostcode: input.drop.postcode ?? '',
        dropFloor: input.drop.floor,
        dropHasLift: input.drop.hasLift,
        dropParkingAvailable: input.drop.parkingAvailable,
        dropParkingDistanceMeters: input.drop.parkingDistanceMeters,

        approxDistanceMiles: input.approxDistanceMiles,

        inventoryItems: input.inventoryItems as Prisma.InputJsonValue,
        boxesEstimate: input.boxesEstimate,

        needsDisassembly: input.needsDisassembly,
        itemsForAssembly: input.itemsForAssembly,

        packingService: input.packingService,
        packingType: input.packingType,
        packingTypeLabel: input.packingTypeLabel,

        hasFragileItems: input.hasFragileItems,
        fragileDetails: input.fragileDetails,

        notes: input.notes,

        customFieldValues:
          input.customFields && Object.keys(input.customFields).length > 0
            ? (input.customFields as Prisma.InputJsonValue)
            : undefined,
      },
      include,
    });

    return toRecord(row);
  }

  async list({ status, page, pageSize }: ListQuotesArgs): Promise<ListQuotesResult> {
    const where: Prisma.QuoteRequestWhereInput = status ? { status } : {};

    const [rows, total] = await Promise.all([
      prisma.quoteRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include,
      }),
      prisma.quoteRequest.count({ where }),
    ]);

    return { records: rows.map(toRecord), total };
  }

  async updateStatus(id: string, status: QuoteStatus): Promise<QuoteRequestRecord> {
    const row = await prisma.quoteRequest.update({ where: { id }, data: { status }, include });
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

  async findByReference(reference: string): Promise<QuoteRequestRecord | null> {
    const row = await prisma.quoteRequest.findUnique({ where: { reference }, include });
    return row ? toRecord(row) : null;
  }

  async findById(id: string): Promise<QuoteRequestRecord | null> {
    const row = await prisma.quoteRequest.findUnique({ where: { id }, include });
    return row ? toRecord(row) : null;
  }
}
