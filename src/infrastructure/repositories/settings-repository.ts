import { cache } from "react";
import { prisma } from "@/infrastructure/db/prisma";
import type { SettingsRepository } from "@/application/ports/settings-repository";
import type { SiteSettings, BusinessHours } from "@/domain/entities/site-settings";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-config";
import type { Prisma, SiteSettings as PrismaSiteSettings } from "@prisma/client";

const SETTINGS_ID = "singleton";

function toDomain(row: PrismaSiteSettings): SiteSettings {
  return {
    name: row.name,
    fullName: row.fullName,
    tagline: row.tagline,
    description: row.description,
    phone: row.phone,
    email: row.email,
    addressLine1: row.addressLine1,
    addressLocality: row.addressLocality,
    addressPostcode: row.addressPostcode,
    hours: row.hours as unknown as BusinessHours[],
    facebookUrl: row.facebookUrl ?? undefined,
    instagramUrl: row.instagramUrl ?? undefined,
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
    addressLine1: data.addressLine1,
    addressLocality: data.addressLocality,
    addressPostcode: data.addressPostcode,
    hours: data.hours as unknown as Prisma.InputJsonValue,
    facebookUrl: data.facebookUrl,
    instagramUrl: data.instagramUrl,
  };
}

export class PrismaSettingsRepository implements SettingsRepository {
  async get(): Promise<SiteSettings> {
    const existing = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
    if (existing) return toDomain(existing);

    const created = await prisma.siteSettings.create({
      data: { id: SETTINGS_ID, ...toPrismaData(DEFAULT_SITE_SETTINGS) },
    });
    return toDomain(created);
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
