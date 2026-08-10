"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import type { JobSheetRecord } from "@/domain/entities/job-sheet";
import { TextField, TextAreaField } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";

const formSchema = z.object({
  customerName: z.string().min(2, "Enter the customer's name").max(120),
  customerEmail: z.string().email("Enter a valid email address"),
  customerPhone: z.string().trim().min(10, "Enter a valid UK phone number").max(20),
  billingAddress: z.string().max(500).optional(),
  dueDate: z.string().optional(),
  vatRate: z.number().int().min(0).max(100),
  notes: z.string().max(2000).optional(),
  paymentTerms: z.string().max(200).optional(),
  lineItems: z
    .array(
      z.object({
        description: z.string().min(1, "Required"),
        quantity: z.number().int().min(1),
        unitPrice: z.number().min(0),
      })
    )
    .min(1, "Add at least one line item"),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateInvoiceFromJob({ job }: { job: JobSheetRecord }) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: job.customerName,
      customerEmail: job.customerEmail,
      customerPhone: job.customerPhone,
      billingAddress: job.pickup.address,
      vatRate: 0,
      paymentTerms: "Due within 14 days",
      lineItems: [
        { description: "Removal service", quantity: 1, unitPrice: 0 },
        ...job.charges.map((c) => ({ description: c.label, quantity: 1, unitPrice: c.amountPence / 100 })),
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });

  async function onSubmit(values: FormValues) {
    setSubmitError(null);
    const { lineItems, ...extra } = values;
    const res = await fetch("/api/admin/invoices/from-job-sheet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobSheetId: job.id,
        lineItems: lineItems.map((li) => ({
          description: li.description,
          quantity: li.quantity,
          unitPricePence: Math.round(li.unitPrice * 100),
        })),
        extra,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setSubmitError(body.error ?? "Failed to create invoice.");
      return;
    }
    const record = await res.json();
    router.push(`/admin/invoices/${record.id}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="rounded-2xl border border-ink/10 bg-white p-5">
        <p className="text-sm text-slate">Raising an invoice for</p>
        <p className="font-display text-xl font-extrabold text-ink">
          {job.customerName} <span className="font-mono text-sm font-normal text-slate">{job.jobNumber}</span>
        </p>
        <p className="mt-1 text-xs text-slate">
          The base removal fee below is a placeholder — this business quotes manually, so set the price yourself.
          {job.charges.length > 0 && " Any additional charges logged on the job have been added as separate lines."}
        </p>
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Bill to</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Full name" {...register("customerName")} error={errors.customerName?.message} />
          <TextField label="Phone" {...register("customerPhone")} error={errors.customerPhone?.message} />
          <TextField label="Email" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
          <TextField label="Due date" type="date" {...register("dueDate")} />
        </div>
        <TextAreaField label="Billing address" {...register("billingAddress")} />
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">Line items</h2>
          <Button type="button" size="sm" variant="outline" onClick={() => append({ description: "", quantity: 1, unitPrice: 0 })}>
            <Plus className="h-4 w-4 shrink-0" /> Add line
          </Button>
        </div>
        <div className="flex flex-col gap-2">
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_80px_120px_auto] sm:items-start">
              <TextField label={index === 0 ? "Description" : ""} {...register(`lineItems.${index}.description`)} error={errors.lineItems?.[index]?.description?.message} />
              <TextField label={index === 0 ? "Qty" : ""} type="number" {...register(`lineItems.${index}.quantity`, { valueAsNumber: true })} />
              <TextField label={index === 0 ? "Unit price (£)" : ""} type="number" step="0.01" {...register(`lineItems.${index}.unitPrice`, { valueAsNumber: true })} />
              <button type="button" onClick={() => remove(index)} disabled={fields.length === 1} className={index === 0 ? "mt-8" : ""} aria-label="Remove line item">
                <Trash2 className="h-4 w-4 shrink-0 text-slate hover:text-danger" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-ink">Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="VAT rate (%)" type="number" {...register("vatRate", { valueAsNumber: true })} />
          <TextField label="Payment terms" {...register("paymentTerms")} />
        </div>
        <TextAreaField label="Notes (shown on the invoice)" {...register("notes")} />
      </section>

      {submitError && <p className="text-sm font-medium text-danger">{submitError}</p>}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
          Create invoice
        </Button>
      </div>
    </form>
  );
}
