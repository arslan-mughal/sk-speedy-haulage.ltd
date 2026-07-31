import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      tone: {
        neutral: "bg-ink/5 text-ink",
        route: "bg-route-light text-route-dark",
        amber: "bg-amber/15 text-amber-dark",
        success: "bg-success-light text-success",
        danger: "bg-danger-light text-danger",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
);

interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
