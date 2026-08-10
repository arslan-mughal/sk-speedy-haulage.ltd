"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRatingInput({
  value,
  onChange,
  size = "md",
}: {
  value: number;
  onChange: (value: number) => void;
  size?: "md" | "lg";
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const display = hovered ?? value;
  const starSize = size === "lg" ? "h-8 w-8" : "h-6 w-6";

  return (
    <div className="flex items-center gap-1" role="radiogroup">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(null)}
          className="p-0.5"
        >
          <Star
            className={cn(starSize, n <= display ? "fill-amber text-amber" : "fill-transparent text-ink/20")}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}
