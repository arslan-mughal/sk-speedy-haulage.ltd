import type { Metadata } from "next";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { SettingsForm } from "@/presentation/components/admin/settings-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Site Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Site settings</h1>
        <p className="mt-1 text-sm text-slate">
          Changes here update the live site immediately — header, footer, contact page, and
          quote confirmations all pull from this.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
