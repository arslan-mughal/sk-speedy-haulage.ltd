import type { QuoteStatus } from "@/domain/entities/quote-request";
import { Badge } from "@/presentation/components/ui/badge";

const statusConfig: Record<QuoteStatus, { label: string; tone: "neutral" | "route" | "amber" | "success" | "danger" }> = {
  NEW: { label: "New", tone: "amber" },
  CONTACTED: { label: "Contacted", tone: "route" },
  QUOTED: { label: "Quoted", tone: "route" },
  BOOKED: { label: "Booked", tone: "success" },
  DECLINED: { label: "Declined", tone: "danger" },
  COMPLETED: { label: "Completed", tone: "neutral" },
};

export function StatusBadge({ status }: { status: QuoteStatus }) {
  const config = statusConfig[status];
  return <Badge tone={config.tone}>{config.label}</Badge>;
}

export { statusConfig };
