"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight } from "lucide-react";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import { Button } from "@/presentation/components/ui/button";

export function ConvertQuoteToJob({ quote }: { quote: QuoteRequestRecord }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConvert() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/job-sheets/from-quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteRequestId: quote.id }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Failed to create job sheet.");
      setLoading(false);
      return;
    }
    const record = await res.json();
    router.push(`/admin/job-sheets/${record.id}`);
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
      <div>
        <p className="text-sm text-slate">Creating a job sheet from</p>
        <p className="font-display text-xl font-extrabold text-ink">
          {quote.fullName} <span className="font-mono text-sm font-normal text-slate">{quote.reference}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 text-sm text-ink sm:grid-cols-2">
        <p>
          <span className="text-slate">Route: </span>
          {quote.pickup.postcode} → {quote.drop.postcode}
        </p>
        <p>
          <span className="text-slate">Property: </span>
          {quote.propertyType}
        </p>
        <p>
          <span className="text-slate">Phone: </span>
          {quote.phone}
        </p>
        <p>
          <span className="text-slate">Email: </span>
          {quote.email}
        </p>
      </div>

      <p className="text-xs text-slate">
        Customer, property and address details will be copied across. You can set the schedule, assign crew &
        a vehicle, and adjust anything else on the job sheet itself once it&apos;s created.
      </p>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}

      <div className="flex justify-end">
        <Button type="button" onClick={handleConvert} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <ArrowRight className="h-4 w-4 shrink-0" />}
          Create job sheet
        </Button>
      </div>
    </div>
  );
}
