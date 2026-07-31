import { cn } from "@/lib/utils";

interface StatTagProps {
  label: string;
  value: string;
  className?: string;
}

export function StatTag({ label, value, className }: StatTagProps) {
  return (
    <div className={cn("flex flex-col gap-1 border-l-2 border-amber pl-3", className)}>
      <span className="label-eyebrow text-[11px] text-slate">{label}</span>
      <span className="font-mono text-sm text-ink">{value}</span>
    </div>
  );
}
