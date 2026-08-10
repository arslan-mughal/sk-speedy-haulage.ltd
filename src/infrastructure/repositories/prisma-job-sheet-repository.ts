import { prisma } from "@/infrastructure/db/prisma";
import type {
  JobSheetRepository,
  ListJobSheetsArgs,
  ListJobSheetsResult,
} from "@/application/ports/job-sheet-repository";
import {
  JOB_STATUSES,
  buildDefaultChecklist,
  generateJobNumber,
} from "@/domain/entities/job-sheet";
import type {
  JobSheetInput,
  JobSheetRecord,
  JobStatus,
  JobCrewRole,
  JobStage,
  JobPhotoCategory,
  JobSignatureType,
  ChecklistItem,
} from "@/domain/entities/job-sheet";
// InventoryItems is defined in quote-request.ts, not job-sheet.ts — the
// latter only imports it internally (for its own inventoryItems field
// type) without re-exporting it, so this needs its own direct import.
import type { InventoryItems } from "@/domain/entities/quote-request";
import type { Prisma } from "@prisma/client";

const include = {
  crewAssignments: { include: { crew: true } },
  vehicleAssignments: { include: { vehicle: true } },
  timeLogs: { include: { crew: true }, orderBy: { clockIn: "asc" as const } },
  photos: { orderBy: { createdAt: "asc" as const } },
  signatures: { orderBy: { signedAt: "asc" as const } },
  charges: { orderBy: { createdAt: "asc" as const } },
  invoice: { select: { id: true, invoiceNumber: true, status: true } },
  reviewRequest: { select: { status: true, emailSentAt: true, whatsappSentAt: true } },
} satisfies Prisma.JobSheetInclude;

type JobSheetWithRelations = Prisma.JobSheetGetPayload<{ include: typeof include }>;

function toRecord(row: JobSheetWithRelations): JobSheetRecord {
  return {
    id: row.id,
    jobNumber: row.jobNumber,
    quoteRequestId: row.quoteRequestId ?? undefined,
    status: row.status as JobStatus,

    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,

    propertyType: row.propertyType,
    moveDate: row.moveDate ? row.moveDate.toISOString() : undefined,
    scheduledStart: row.scheduledStart ? row.scheduledStart.toISOString() : undefined,
    scheduledEnd: row.scheduledEnd ? row.scheduledEnd.toISOString() : undefined,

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
    approxDistanceMiles: row.approxDistanceMiles ?? undefined,

    inventoryItems: (row.inventoryItems as InventoryItems | null) ?? undefined,
    boxesEstimate: row.boxesEstimate ?? undefined,
    customFieldValues:
      (row.customFieldValues as Record<string, string | number | boolean> | null) ?? undefined,

    needsDisassembly: row.needsDisassembly,
    itemsForAssembly: row.itemsForAssembly ?? undefined,

    packingService: row.packingService,
    packingType: row.packingType ?? undefined,
    packingTypeLabel: row.packingTypeLabel ?? undefined,

    hasFragileItems: row.hasFragileItems,
    fragileDetails: row.fragileDetails ?? undefined,

    checklist: (row.checklist as ChecklistItem[] | null) ?? [],
    internalNotes: row.internalNotes ?? undefined,
    crewNotes: row.crewNotes ?? undefined,
    completedAt: row.completedAt ? row.completedAt.toISOString() : undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),

    crew: row.crewAssignments.map((a) => ({
      id: a.id,
      crewId: a.crewId,
      name: a.crew.name,
      phone: a.crew.phone,
      title: a.crew.title,
      role: a.role as JobCrewRole,
    })),
    vehicles: row.vehicleAssignments.map((a) => ({
      id: a.id,
      vehicleId: a.vehicleId,
      name: a.vehicle.name,
      registration: a.vehicle.registration,
      type: a.vehicle.type,
    })),
    timeLogs: row.timeLogs.map((t) => ({
      id: t.id,
      crewId: t.crewId,
      crewName: t.crew.name,
      stage: t.stage as JobStage,
      clockIn: t.clockIn.toISOString(),
      clockOut: t.clockOut ? t.clockOut.toISOString() : undefined,
      notes: t.notes ?? undefined,
    })),
    photos: row.photos.map((p) => ({
      id: p.id,
      category: p.category as JobPhotoCategory,
      dataUrl: p.dataUrl,
      caption: p.caption ?? undefined,
      createdAt: p.createdAt.toISOString(),
    })),
    signatures: row.signatures.map((s) => ({
      id: s.id,
      type: s.type as JobSignatureType,
      signedName: s.signedName,
      dataUrl: s.dataUrl,
      signedAt: s.signedAt.toISOString(),
    })),
    charges: row.charges.map((c) => ({
      id: c.id,
      label: c.label,
      amountPence: c.amountPence,
      note: c.note ?? undefined,
      createdAt: c.createdAt.toISOString(),
    })),
    invoice: row.invoice
      ? { id: row.invoice.id, invoiceNumber: row.invoice.invoiceNumber, status: row.invoice.status }
      : undefined,
    reviewRequest: row.reviewRequest
      ? {
          status: row.reviewRequest.status,
          emailSentAt: row.reviewRequest.emailSentAt ? row.reviewRequest.emailSentAt.toISOString() : undefined,
          whatsappSentAt: row.reviewRequest.whatsappSentAt
            ? row.reviewRequest.whatsappSentAt.toISOString()
            : undefined,
        }
      : undefined,
  };
}

function inputToData(input: Partial<JobSheetInput>): Prisma.JobSheetUpdateInput {
  const data: Prisma.JobSheetUpdateInput = {};

  if (input.customerName !== undefined) data.customerName = input.customerName;
  if (input.customerEmail !== undefined) data.customerEmail = input.customerEmail;
  if (input.customerPhone !== undefined) data.customerPhone = input.customerPhone;

  if (input.propertyType !== undefined) data.propertyType = input.propertyType;
  if (input.moveDate !== undefined) data.moveDate = input.moveDate ? new Date(input.moveDate) : null;
  if (input.scheduledStart !== undefined)
    data.scheduledStart = input.scheduledStart ? new Date(input.scheduledStart) : null;
  if (input.scheduledEnd !== undefined)
    data.scheduledEnd = input.scheduledEnd ? new Date(input.scheduledEnd) : null;

  if (input.pickup) {
    data.pickupAddress = input.pickup.address;
    data.pickupPostcode = input.pickup.postcode;
    data.pickupFloor = input.pickup.floor;
    data.pickupHasLift = input.pickup.hasLift;
    data.pickupParkingAvailable = input.pickup.parkingAvailable;
    data.pickupParkingDistanceMeters = input.pickup.parkingDistanceMeters;
  }
  if (input.drop) {
    data.dropAddress = input.drop.address;
    data.dropPostcode = input.drop.postcode;
    data.dropFloor = input.drop.floor;
    data.dropHasLift = input.drop.hasLift;
    data.dropParkingAvailable = input.drop.parkingAvailable;
    data.dropParkingDistanceMeters = input.drop.parkingDistanceMeters;
  }
  if (input.approxDistanceMiles !== undefined) data.approxDistanceMiles = input.approxDistanceMiles;

  if (input.inventoryItems !== undefined)
    data.inventoryItems = input.inventoryItems as Prisma.InputJsonValue;
  if (input.boxesEstimate !== undefined) data.boxesEstimate = input.boxesEstimate;

  if (input.needsDisassembly !== undefined) data.needsDisassembly = input.needsDisassembly;
  if (input.itemsForAssembly !== undefined) data.itemsForAssembly = input.itemsForAssembly;

  if (input.packingService !== undefined) data.packingService = input.packingService;
  if (input.packingType !== undefined) data.packingType = input.packingType;
  if (input.packingTypeLabel !== undefined) data.packingTypeLabel = input.packingTypeLabel;

  if (input.hasFragileItems !== undefined) data.hasFragileItems = input.hasFragileItems;
  if (input.fragileDetails !== undefined) data.fragileDetails = input.fragileDetails;

  if (input.internalNotes !== undefined) data.internalNotes = input.internalNotes;

  return data;
}

export class PrismaJobSheetRepository implements JobSheetRepository {
  async create(input: JobSheetInput): Promise<JobSheetRecord> {
    const MAX_ATTEMPTS = 5;
    let lastError: unknown;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const jobNumber = generateJobNumber();
      try {
        const row = await prisma.jobSheet.create({
          data: {
            jobNumber,
            status: "DRAFT",
            checklist: buildDefaultChecklist() as unknown as Prisma.InputJsonValue,
            ...inputToData(input),
          } as Prisma.JobSheetCreateInput,
          include,
        });
        return toRecord(row);
      } catch (error) {
        const isUniqueViolation =
          error instanceof Error && "code" in error && (error as { code?: string }).code === "P2002";
        if (!isUniqueViolation) throw error;
        lastError = error;
      }
    }
    throw lastError;
  }

  async createFromQuote(quoteRequestId: string, extra: Partial<JobSheetInput>): Promise<JobSheetRecord> {
    const quote = await prisma.quoteRequest.findUniqueOrThrow({ where: { id: quoteRequestId } });

    const MAX_ATTEMPTS = 5;
    let lastError: unknown;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      // Reuse the lead's own reference as the job number (attempt 0), so
      // the same "SKSR-482913" identifies this move across the lead, job
      // sheet, and later its invoice — see generateJobNumber(). This can't
      // actually collide (QuoteRequest.reference is unique, and a quote
      // can only ever have one job sheet via quoteRequestId's own unique
      // constraint), so the random fallback on a retry is just a defensive
      // backstop, not something normal operation should ever reach.
      const jobNumber = attempt === 0 ? generateJobNumber(quote.reference) : generateJobNumber();
      try {
        const row = await prisma.jobSheet.create({
          data: {
            jobNumber,
            status: "DRAFT",
            quoteRequestId,
            checklist: buildDefaultChecklist() as unknown as Prisma.InputJsonValue,

            customerName: quote.fullName,
            customerEmail: quote.email,
            customerPhone: quote.phone,
            propertyType: quote.propertyType,
            moveDate: quote.moveDate,

            pickupAddress: quote.pickupAddress,
            pickupPostcode: quote.pickupPostcode,
            pickupFloor: quote.pickupFloor,
            pickupHasLift: quote.pickupHasLift,
            pickupParkingAvailable: quote.pickupParkingAvailable,
            pickupParkingDistanceMeters: quote.pickupParkingDistanceMeters,

            dropAddress: quote.dropAddress,
            dropPostcode: quote.dropPostcode,
            dropFloor: quote.dropFloor,
            dropHasLift: quote.dropHasLift,
            dropParkingAvailable: quote.dropParkingAvailable,
            dropParkingDistanceMeters: quote.dropParkingDistanceMeters,

            approxDistanceMiles: quote.approxDistanceMiles,
            inventoryItems: quote.inventoryItems as Prisma.InputJsonValue,
            boxesEstimate: quote.boxesEstimate,
            customFieldValues: (quote.customFieldValues ?? undefined) as Prisma.InputJsonValue | undefined,

            needsDisassembly: quote.needsDisassembly,
            itemsForAssembly: quote.itemsForAssembly,

            packingService: quote.packingService,
            packingType: quote.packingType,
            packingTypeLabel: quote.packingTypeLabel,

            hasFragileItems: quote.hasFragileItems,
            fragileDetails: quote.fragileDetails,

            ...inputToData(extra),
          } as Prisma.JobSheetCreateInput,
          include,
        });
        return toRecord(row);
      } catch (error) {
        const isJobNumberCollision =
          error instanceof Error &&
          "code" in error &&
          (error as { code?: string; meta?: { target?: string[] } }).code === "P2002" &&
          (error as { meta?: { target?: string[] } }).meta?.target?.includes("jobNumber");
        if (!isJobNumberCollision) throw error;
        lastError = error;
      }
    }
    throw lastError;
  }

  async findById(id: string): Promise<JobSheetRecord | null> {
    const row = await prisma.jobSheet.findUnique({ where: { id }, include });
    return row ? toRecord(row) : null;
  }

  async list({ status, page, pageSize }: ListJobSheetsArgs): Promise<ListJobSheetsResult> {
    const where: Prisma.JobSheetWhereInput = status ? { status } : {};

    const [rows, total] = await Promise.all([
      prisma.jobSheet.findMany({
        where,
        include,
        orderBy: [{ scheduledStart: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.jobSheet.count({ where }),
    ]);

    return { records: rows.map(toRecord), total };
  }

  async update(id: string, input: Partial<JobSheetInput>): Promise<JobSheetRecord> {
    const row = await prisma.jobSheet.update({ where: { id }, data: inputToData(input), include });
    return toRecord(row);
  }

  async updateStatus(id: string, status: JobStatus): Promise<JobSheetRecord> {
    const row = await prisma.jobSheet.update({
      where: { id },
      data: { status, completedAt: status === "COMPLETED" ? new Date() : undefined },
      include,
    });
    return toRecord(row);
  }

  async updateChecklist(id: string, checklist: ChecklistItem[]): Promise<JobSheetRecord> {
    const row = await prisma.jobSheet.update({
      where: { id },
      data: { checklist: checklist as unknown as Prisma.InputJsonValue },
      include,
    });
    return toRecord(row);
  }

  async updateCrewNotes(id: string, crewNotes: string): Promise<JobSheetRecord> {
    const row = await prisma.jobSheet.update({ where: { id }, data: { crewNotes }, include });
    return toRecord(row);
  }

  async countByStatus(): Promise<Record<JobStatus, number>> {
    const rows = await prisma.jobSheet.groupBy({ by: ["status"], _count: { status: true } });
    const counts = Object.fromEntries(JOB_STATUSES.map((s) => [s, 0])) as Record<JobStatus, number>;
    for (const row of rows) counts[row.status as JobStatus] = row._count.status;
    return counts;
  }

  async assignCrew(jobSheetId: string, crewId: string, role: JobCrewRole): Promise<JobSheetRecord> {
    await prisma.jobCrewAssignment.upsert({
      where: { jobSheetId_crewId: { jobSheetId, crewId } },
      create: { jobSheetId, crewId, role },
      update: { role },
    });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async unassignCrew(jobSheetId: string, crewId: string): Promise<JobSheetRecord> {
    await prisma.jobCrewAssignment.delete({ where: { jobSheetId_crewId: { jobSheetId, crewId } } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async assignVehicle(jobSheetId: string, vehicleId: string): Promise<JobSheetRecord> {
    await prisma.jobVehicleAssignment.upsert({
      where: { jobSheetId_vehicleId: { jobSheetId, vehicleId } },
      create: { jobSheetId, vehicleId },
      update: {},
    });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async unassignVehicle(jobSheetId: string, vehicleId: string): Promise<JobSheetRecord> {
    await prisma.jobVehicleAssignment.delete({ where: { jobSheetId_vehicleId: { jobSheetId, vehicleId } } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async clockIn(jobSheetId: string, crewId: string, stage: JobStage, notes?: string): Promise<JobSheetRecord> {
    await prisma.jobTimeLog.create({
      data: { jobSheetId, crewId, stage, clockIn: new Date(), notes },
    });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async clockOut(jobSheetId: string, timeLogId: string, notes?: string): Promise<JobSheetRecord> {
    await prisma.jobTimeLog.update({
      where: { id: timeLogId },
      data: { clockOut: new Date(), notes },
    });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async addPhoto(
    jobSheetId: string,
    category: JobPhotoCategory,
    dataUrl: string,
    caption?: string
  ): Promise<JobSheetRecord> {
    await prisma.jobPhoto.create({ data: { jobSheetId, category, dataUrl, caption } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async deletePhoto(jobSheetId: string, photoId: string): Promise<JobSheetRecord> {
    await prisma.jobPhoto.delete({ where: { id: photoId } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async addSignature(
    jobSheetId: string,
    type: JobSignatureType,
    signedName: string,
    dataUrl: string
  ): Promise<JobSheetRecord> {
    await prisma.jobSignature.create({ data: { jobSheetId, type, signedName, dataUrl } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async addCharge(jobSheetId: string, label: string, amountPence: number, note?: string): Promise<JobSheetRecord> {
    await prisma.jobCharge.create({ data: { jobSheetId, label, amountPence, note } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }

  async deleteCharge(jobSheetId: string, chargeId: string): Promise<JobSheetRecord> {
    await prisma.jobCharge.delete({ where: { id: chargeId } });
    return this.findById(jobSheetId) as Promise<JobSheetRecord>;
  }
}
