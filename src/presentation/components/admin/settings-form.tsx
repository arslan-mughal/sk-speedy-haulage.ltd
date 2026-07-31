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

export function SettingsForm({ initialSettings }: { initialSettings: SiteSettings }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      ...initialSettings,
      facebookUrl: initialSettings.facebookUrl ?? "",
      instagramUrl: initialSettings.instagramUrl ?? "",
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "hours" });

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
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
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
        <TextField
          label="Tagline"
          {...register("tagline")}
          error={errors.tagline?.message}
        />
        <TextAreaField
          label="Description"
          hint="Used for SEO meta description and social share previews"
          {...register("description")}
          error={errors.description?.message}
        />
      </section>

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
          label="Address line"
          {...register("addressLine1")}
          error={errors.addressLine1?.message}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Town / city"
            {...register("addressLocality")}
            error={errors.addressLocality?.message}
          />
          <TextField
            label="Postcode"
            {...register("addressPostcode")}
            error={errors.addressPostcode?.message}
          />
        </div>
      </section>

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
            <Plus className="h-4 w-4" /> Add row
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
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {errors.hours?.message && (
          <p className="text-xs font-medium text-danger">{errors.hours.message}</p>
        )}
      </section>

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

      <div className="flex items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "saving"}>
          {status === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
          Save changes
        </Button>
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-success">
            <CheckCircle2 className="h-4 w-4" /> Saved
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
