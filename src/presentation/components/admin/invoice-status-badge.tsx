import type { InvoiceStatus } from "@/domain/entities/invoice";
import { Badge } from "@/presentation/components/ui/badge";

const invoiceStatusConfig: Record<InvoiceStatus, { label: string; tone: "neutral" | "route" | "amber" | "success" | "danger" }> = {
  DRAFT: { label: "Draft", tone: "neutral" },
  SENT: { label: "Sent", tone: "route" },
  PARTIALLY_PAID: { label: "Partially paid", tone: "amber" },
  PAID: { label: "Paid", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const config = invoiceStatusConfig[status];
  return <Badge tone={config.tone}>{config.label}</Badge>;
}

export { invoiceStatusConfig };
