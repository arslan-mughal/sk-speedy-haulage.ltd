"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * One shared visual language for every tab row in the admin — section tabs
 * that swap content via client state (Settings, Legal pages, Quote fields,
 * Quote options, Inventory items) and status-filter tabs that navigate via
 * the URL (Leads, Job sheets, Invoices, Reviews). Same look either way:
 * TabList is the pill-shaped container, TabButton/TabLink are the two
 * interaction models sharing one tone/sizing implementation so they can
 * never quietly drift apart again.
 */

interface TabListProps {
  label: string;
  children: React.ReactNode;
  /** "nested" for a secondary tab row underneath a primary one (e.g. room tabs under a property-type tab) — same shape, quieter background. */
  variant?: "default" | "nested";
  className?: string;
}

export function TabList({ label, children, variant = "default", className }: TabListProps) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "flex flex-wrap gap-1 rounded-xl border border-ink/10 p-1",
        variant === "nested" ? "bg-cargo-dim/40" : "bg-white",
        className
      )}
    >
      {children}
    </div>
  );
}

const baseTabClass = "relative whitespace-nowrap rounded-lg transition-colors";

function tabSizeClass(size: "md" | "sm") {
  return size === "sm" ? "px-3 py-1.5 text-xs font-medium" : "px-3.5 py-2.5 text-sm font-semibold";
}

function tabToneClass(active: boolean) {
  return active ? "bg-ink text-cargo" : "text-ink/60 hover:bg-ink/5 hover:text-ink";
}

interface TabTriggerSharedProps {
  active: boolean;
  children: React.ReactNode;
  /** "sm" for a nested/secondary tab row — smaller padding and type. */
  size?: "md" | "sm";
  /** Small red dot — e.g. to flag a section with a validation error. */
  hasIndicator?: boolean;
  /** Stretch to fill its row on mobile, like a segmented control. */
  stretchOnMobile?: boolean;
}

/** For tabs that swap content via client state (no navigation). */
export function TabButton({
  active,
  onClick,
  children,
  size = "md",
  hasIndicator,
  stretchOnMobile,
}: TabTriggerSharedProps & { onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        baseTabClass,
        tabSizeClass(size),
        stretchOnMobile && "flex-1 sm:flex-none",
        tabToneClass(active)
      )}
    >
      {children}
      {hasIndicator && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-danger" />}
    </button>
  );
}

/** For tabs that filter a server-rendered list via a URL param — shareable/bookmarkable, keeps browser back/forward working. */
export function TabLink({
  href,
  active,
  children,
  size = "md",
  hasIndicator,
  stretchOnMobile,
}: TabTriggerSharedProps & { href: string }) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={active}
      className={cn(
        baseTabClass,
        tabSizeClass(size),
        stretchOnMobile && "flex-1 sm:flex-none",
        tabToneClass(active)
      )}
    >
      {children}
      {hasIndicator && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-danger" />}
    </Link>
  );
}
