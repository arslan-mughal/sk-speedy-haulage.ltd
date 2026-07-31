import { CheckCircle2, Truck, Users, Phone } from "lucide-react";
import { formatPence, formatPriceRange, toTelHref } from "@/lib/format";
import { buttonVariants } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

export interface QuoteResult {
  reference: string;
  estimatedPriceLowPence: number;
  estimatedPriceHighPence: number;
  vehicleRecommendation: string;
  crewSize: number;
  breakdown: { label: string; amountPence: number }[];
  vatEnabled: boolean;
  vatRatePercent: number;
}

interface ContactInfo {
  phone: string;
  email: string;
}

export function PriceEstimateCard({
  result,
  contact,
}: {
  result: QuoteResult;
  contact: ContactInfo;
}) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-ink/10 bg-white p-8">
      <div className="flex items-center gap-3 text-success">
        <CheckCircle2 className="h-6 w-6" />
        <span className="text-sm font-semibold">Quote reference {result.reference}</span>
      </div>

      <div>
        <span className="label-eyebrow text-xs text-slate">Estimated price</span>
        <p className="mt-1 font-display text-4xl font-extrabold text-ink">
          {formatPriceRange(result.estimatedPriceLowPence, result.estimatedPriceHighPence)}
        </p>
        <p className="mt-2 text-sm text-slate">
          Final price confirmed after we check the details — this range reflects
          typical on-the-day variables like exact access and volume.
        </p>
        <p className="mt-1 text-xs font-medium text-slate">
          {result.vatEnabled
            ? `Includes VAT at ${result.vatRatePercent}%`
            : "No VAT charged"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 border-y border-ink/10 py-4 sm:grid-cols-2">
        <div className="flex items-center gap-2.5">
          <Truck className="h-4 w-4 text-route" />
          <span className="text-sm text-ink/80">{result.vehicleRecommendation}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Users className="h-4 w-4 text-route" />
          <span className="text-sm text-ink/80">
            {result.crewSize}-person crew recommended
          </span>
        </div>
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer font-medium text-ink">Price breakdown</summary>
        <ul className="mt-3 flex flex-col gap-1.5 font-mono text-xs">
          {result.breakdown.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-4 text-ink/70">
              <span className="truncate">{item.label}</span>
              <span
                className={cn("shrink-0", item.amountPence < 0 && "text-success")}
              >
                {item.amountPence < 0 ? "-" : ""}
                {formatPence(Math.abs(item.amountPence))}
              </span>
            </li>
          ))}
        </ul>
      </details>

      <div className="flex flex-wrap gap-3 pt-2">
        <a href={toTelHref(contact.phone)} className={buttonVariants({ size: "lg" })}>
          <Phone className="h-4 w-4" /> Call to confirm booking
        </a>
        <a
          href={`mailto:${contact.email}?subject=Quote ${result.reference}`}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Email us instead
        </a>
      </div>
    </div>
  );
}
