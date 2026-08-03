import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Builds a compact page-number window around the current page, e.g. for
 * page 6 of 20: [1, "ellipsis", 5, 6, 7, "ellipsis", 20]
 */
function getPageWindow(current: number, total: number): (number | "ellipsis")[] {
  const delta = 1;
  const left = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  const window: (number | "ellipsis")[] = [1];
  if (left > 2) window.push("ellipsis");
  for (let i = left; i <= right; i++) window.push(i);
  if (right < total - 1) window.push("ellipsis");
  if (total > 1) window.push(total);
  return window;
}

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const items = getPageWindow(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-1.5 pt-2"
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-label="Previous page"
        aria-disabled={page === 1}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 bg-white text-ink/70 transition-colors",
          page === 1
            ? "pointer-events-none opacity-40"
            : "hover:border-ink/20 hover:text-ink"
        )}
      >
        <ChevronLeft className="h-4 w-4 shrink-0" />
      </Link>

      {items.map((item, i) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${i}`} className="px-1.5 text-sm text-slate">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={buildHref(item)}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors",
              item === page
                ? "bg-ink text-cargo"
                : "border border-ink/10 bg-white text-ink/70 hover:border-ink/20 hover:text-ink"
            )}
          >
            {item}
          </Link>
        )
      )}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-label="Next page"
        aria-disabled={page === totalPages}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 bg-white text-ink/70 transition-colors",
          page === totalPages
            ? "pointer-events-none opacity-40"
            : "hover:border-ink/20 hover:text-ink"
        )}
      >
        <ChevronRight className="h-4 w-4 shrink-0" />
      </Link>
    </nav>
  );
}
