import type { SiteSettings } from "@/domain/entities/site-settings";

export interface SettingsRepository {
  /** Returns the current settings, seeding sensible defaults on first read. */
  get(): Promise<SiteSettings>;
  update(data: SiteSettings): Promise<SiteSettings>;
}
