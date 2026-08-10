import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only star display (server-safe) — used on the public testimonials section and the admin review list. */
export function StarRatingDisplay({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const starSize = size === "md" ? "h-5 w-5" : "h-4 w-4";
  const rounded = Math.round(rating);

  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(starSize, n <= rounded ? "fill-amber text-amber" : "fill-transparent text-ink/20")}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}
