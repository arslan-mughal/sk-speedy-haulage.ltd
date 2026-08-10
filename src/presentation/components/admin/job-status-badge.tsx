import type { JobStatus } from "@/domain/entities/job-sheet";
import { Badge } from "@/presentation/components/ui/badge";

const jobStatusConfig: Record<JobStatus, { label: string; tone: "neutral" | "route" | "amber" | "success" | "danger" }> = {
  DRAFT: { label: "Draft", tone: "neutral" },
  SCHEDULED: { label: "Scheduled", tone: "amber" },
  IN_PROGRESS: { label: "In progress", tone: "route" },
  COMPLETED: { label: "Completed", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const config = jobStatusConfig[status];
  return <Badge tone={config.tone}>{config.label}</Badge>;
}

export { jobStatusConfig };
