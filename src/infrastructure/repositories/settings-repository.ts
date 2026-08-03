import { cache } from "react";
import { prisma } from "@/infrastructure/db/prisma";
import type { SettingsRepository } from "@/application/ports/settings-repository";
import type { SiteSettings, BusinessHours } from "@/domain/entities/site-settings";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-config";
import { Prisma } from "@prisma/client";
import type { SiteSettings as PrismaSiteSettings } from "@prisma/client";

const SETTINGS_ID = "singleton";

function toDomain(row: PrismaSiteSettings): SiteSettings {
  return {
    name: row.name,
    fullName: row.fullName,
    tagline: row.tagline,
    description: row.description,
    phone: row.phone,
    email: row.email,
    whatsappNumber: row.whatsappNumber ?? undefined,
    addressLine1: row.addressLine1 ?? undefined,
    addressLocality: row.addressLocality ?? undefined,
    addressPostcode: row.addressPostcode ?? undefined,
    hours: row.hours as unknown as BusinessHours[],
    facebookUrl: row.facebookUrl ?? undefined,
    instagramUrl: row.instagramUrl ?? undefined,
    quoteReferencePrefix: row.quoteReferencePrefix ?? undefined,
  };
}

function toPrismaData(data: SiteSettings): Omit<Prisma.SiteSettingsCreateInput, "id"> {
  return {
    name: data.name,
    fullName: data.fullName,
    tagline: data.tagline,
    description: data.description,
    phone: data.phone,
    email: data.email,
    // Explicit null (not undefined) so clearing a field in the admin form
    // actually clears it — Prisma's update() treats `undefined` as "leave
    // this field unchanged," not "set it to empty."
    whatsappNumber: data.whatsappNumber ?? null,
    addressLine1: data.addressLine1 ?? null,
    addressLocality: data.addressLocality ?? null,
    addressPostcode: data.addressPostcode ?? null,
    hours: data.hours as unknown as Prisma.InputJsonValue,
    facebookUrl: data.facebookUrl ?? null,
    instagramUrl: data.instagramUrl ?? null,
    quoteReferencePrefix: data.quoteReferencePrefix ?? null,
  };
}

export class PrismaSettingsRepository implements SettingsRepository {
  async get(): Promise<SiteSettings> {
  const existing = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
  if (existing) return toDomain(existing);

  try {
    const created = await prisma.siteSettings.create({
      data: { id: SETTINGS_ID, ...toPrismaData(DEFAULT_SITE_SETTINGS) },
    });
    return toDomain(created);
  } catch (error) {
    // Another concurrent request won the race to create the singleton row
    // first — just fetch what it made instead of erroring.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const row = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
      if (row) return toDomain(row);
    }
    throw error;
  }
}

  async update(data: SiteSettings): Promise<SiteSettings> {
    const prismaData = toPrismaData(data);
    const row = await prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID, ...prismaData },
      update: prismaData,
    });
    return toDomain(row);
  }
}

const repository = new PrismaSettingsRepository();

/**
 * Cached per-request (React's cache()) so every Server Component that needs
 * settings — header, footer, hero, contact page, admin pages — can call
 * this directly without duplicate database round trips in the same render.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  return repository.get();
});

export { repository as settingsRepository };
