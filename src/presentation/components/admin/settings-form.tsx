"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import {
  settingsFormSchema,
  type SettingsFormValues,
} from "@/application/dto/settings-schema";
import type { SiteSettings } from "@/domain/entities/site-settings";
import { TextField, TextAreaField } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "business", label: "Business identity" },
  { id: "contact", label: "Contact details" },
  { id: "hours", label: "Opening hours" },
  { id: "social", label: "Social links" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function SettingsForm({ initialSettings }: { initialSettings: SiteSettings }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [activeTab, setActiveTab] = useState<TabId>("business");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      ...initialSettings,
      whatsappNumber: initialSettings.whatsappNumber ?? "",
      addressLine1: initialSettings.addressLine1 ?? "",
      addressLocality: initialSettings.addressLocality ?? "",
      addressPostcode: initialSettings.addressPostcode ?? "",
      facebookUrl: initialSettings.facebookUrl ?? "",
      instagramUrl: initialSettings.instagramUrl ?? "",
      quoteReferencePrefix: initialSettings.quoteReferencePrefix ?? "",
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "hours" });

  // Fields whose errors live on a tab other than the one currently open —
  // used to badge a tab so a validation error never goes unnoticed.
  const tabHasError: Record<TabId, boolean> = {
    business: !!(errors.name || errors.fullName || errors.tagline || errors.description || errors.quoteReferencePrefix),
    contact: !!(
      errors.phone ||
      errors.email ||
      errors.whatsappNumber ||
      errors.addressLine1 ||
      errors.addressLocality ||
      errors.addressPostcode
    ),
    hours: !!errors.hours,
    social: !!(errors.facebookUrl || errors.instagramUrl),
  };

  async function onSubmit(values: SettingsFormValues) {
    setStatus("saving");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Failed to save");
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Site settings sections"
        className="flex flex-wrap gap-1 rounded-xl border border-ink/10 bg-white p-1"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "relative flex-1 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors sm:flex-none",
              activeTab === tab.id ? "bg-ink text-cargo" : "text-ink/60 hover:bg-ink/5 hover:text-ink"
            )}
          >
            {tab.label}
            {tabHasError[tab.id] && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-danger" />
            )}
          </button>
        ))}
      </div>

      {activeTab === "business" && (
        <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-route">
            Business identity
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Short name"
              hint="Used in the header logo and page titles"
              {...register("name")}
              error={errors.name?.message}
            />
            <TextField
              label="Full legal / trading name"
              {...register("fullName")}
              error={errors.fullName?.message}
            />
          </div>
          <TextField label="Tagline" {...register("tagline")} error={errors.tagline?.message} />
          <TextAreaField
            label="Description"
            hint="Used for SEO meta description and social share previews"
            {...register("description")}
            error={errors.description?.message}
          />
          <TextField
            label="Quote reference prefix"
            hint='Used to generate quote references, e.g. "SKSR" → SKSR-482913. Letters/numbers only, leave blank to use "REF".'
            placeholder="SKSR"
            {...register("quoteReferencePrefix")}
            error={errors.quoteReferencePrefix?.message}
          />
        </section>
      )}

      {activeTab === "contact" && (
        <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-route">
            Contact details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Phone" {...register("phone")} error={errors.phone?.message} />
            <TextField
              label="Email"
              type="email"
              {...register("email")}
              error={errors.email?.message}
            />
          </div>
          <TextField
            label="WhatsApp number (optional)"
            hint="International format, digits only, e.g. 447123456789 — leave blank to hide the floating WhatsApp button"
            {...register("whatsappNumber")}
            error={errors.whatsappNumber?.message}
          />
          <TextField
            label="Address line (optional)"
            hint="Leave all three address fields blank to hide the address everywhere on the site"
            {...register("addressLine1")}
            error={errors.addressLine1?.message}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Town / city (optional)"
              {...register("addressLocality")}
              error={errors.addressLocality?.message}
            />
            <TextField
              label="Postcode (optional)"
              {...register("addressPostcode")}
              error={errors.addressPostcode?.message}
            />
          </div>
        </section>
      )}

      {activeTab === "hours" && (
        <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-route">
              Opening hours
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ days: "", time: "" })}
            >
              <Plus className="h-4 w-4 shrink-0" /> Add row
            </Button>
          </div>
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="flex flex-col gap-3 border-b border-ink/10 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-end sm:border-0 sm:pb-0"
            >
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Days"
                  placeholder="Monday – Friday"
                  {...register(`hours.${index}.days`)}
                  error={errors.hours?.[index]?.days?.message}
                />
                <TextField
                  label="Time"
                  placeholder="07:00 – 19:00"
                  {...register(`hours.${index}.time`)}
                  error={errors.hours?.[index]?.time?.message}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(index)}
                disabled={fields.length <= 1}
                className="self-end text-danger hover:bg-danger-light sm:mb-1.5"
                aria-label="Remove row"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
              </Button>
            </div>
          ))}
          {errors.hours?.message && (
            <p className="text-xs font-medium text-danger">{errors.hours.message}</p>
          )}
        </section>
      )}

      {activeTab === "social" && (
        <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-route">
            Social links (optional)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Facebook URL"
              placeholder="https://facebook.com/yourpage"
              {...register("facebookUrl")}
              error={errors.facebookUrl?.message}
            />
            <TextField
              label="Instagram URL"
              placeholder="https://instagram.com/yourpage"
              {...register("instagramUrl")}
              error={errors.instagramUrl?.message}
            />
          </div>
        </section>
      )}

      <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
        <Button type="submit" size="lg" disabled={status === "saving"}>
          {status === "saving" && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
          Save changes
        </Button>
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> Saved
          </span>
        )}
        {status === "error" && (
          <span className="text-sm font-medium text-danger">
            Something went wrong — please try again.
          </span>
        )}
      </div>
    </form>
  );
}
