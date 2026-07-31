"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import type { SiteSettings } from "@/domain/entities/site-settings";
import { toTelHref } from "@/lib/format";
import { buttonVariants } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

export function Header({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const phoneHref = toTelHref(settings.phone);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cargo/90 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="12" stroke="#14213D" strokeWidth="2" />
            <circle cx="14" cy="14" r="4" fill="#F2A900" />
          </svg>
          <span className="font-display text-xl font-extrabold tracking-tight text-ink">
            {settings.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm font-medium text-ink/70 transition-colors hover:text-ink",
                pathname === item.href && "text-ink"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <a href={phoneHref} className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Phone className="h-4 w-4 text-amber-dark" aria-hidden="true" />
            {settings.phone}
          </a>
          <Link href="/quote" className={buttonVariants({ size: "default" })}>
            Get a quote
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-ink md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink/10 bg-cargo px-4 pb-6 pt-2 sm:px-6 md:hidden">
          <nav className="flex flex-col gap-1">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-base font-medium text-ink hover:bg-ink/5"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3">
            <a href={phoneHref} className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Phone className="h-4 w-4 text-amber-dark" aria-hidden="true" />
              {settings.phone}
            </a>
            <Link
              href="/quote"
              onClick={() => setOpen(false)}
              className={cn(buttonVariants(), "w-full")}
            >
              Get a quote
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
