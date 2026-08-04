"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import {
  legalPageFormSchema,
  type LegalPageFormValues,
} from "@/application/dto/legal-page-schema";
import type { LegalPage, LegalPageSlug } from "@/domain/entities/legal-page";
import { TextField, TextAreaField } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

const TAB_LABELS: Record<LegalPageSlug, string> = {
  "privacy-policy": "Privacy Policy",
  "terms-conditions": "Terms & Conditions",
  "cookie-policy": "Cookie Policy",
};

function LegalPageEditor({ page }: { page: LegalPage }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<LegalPageFormValues>({
    resolver: zodResolver(legalPageFormSchema),
    defaultValues: { title: page.title, content: page.content },
  });

  async function onSubmit(values: LegalPageFormValues) {
    setStatus("saving");
    try {
      const res = await fetch(`/api/admin/legal-pages/${page.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Failed to save");
      setStatus("saved");
      reset(values);
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6"
    >
      <TextField label="Page title" {...register("title")} error={errors.title?.message} />
      <TextAreaField
        label="Content"
        hint="Plain text. Leave a blank line between paragraphs — the page splits on blank lines when it renders."
        rows={18}
        className="font-mono text-sm"
        {...register("content")}
        error={errors.content?.message}
      />
      <p className="text-xs text-slate">
        Live at <span className="font-mono">/{page.slug}</span> and linked from the site footer.
        This is placeholder content, not legal advice — have it reviewed before you rely on it.
      </p>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={status === "saving" || !isDirty}>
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

export function LegalPagesForm({ initialPages }: { initialPages: LegalPage[] }) {
  const [activeSlug, setActiveSlug] = useState<LegalPageSlug>(
    initialPages[0]?.slug ?? "privacy-policy"
  );

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Legal pages"
        className="flex flex-wrap gap-1 rounded-xl border border-ink/10 bg-white p-1"
      >
        {initialPages.map((page) => (
          <button
            key={page.slug}
            type="button"
            role="tab"
            aria-selected={activeSlug === page.slug}
            onClick={() => setActiveSlug(page.slug)}
            className={cn(
              "flex-1 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors sm:flex-none",
              activeSlug === page.slug
                ? "bg-ink text-cargo"
                : "text-ink/60 hover:bg-ink/5 hover:text-ink"
            )}
          >
            {TAB_LABELS[page.slug]}
          </button>
        ))}
      </div>

      {initialPages.map(
        (page) => activeSlug === page.slug && <LegalPageEditor key={page.slug} page={page} />
      )}
    </div>
  );
}
