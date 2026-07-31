"use client";

import { usePathname } from "next/navigation";

/**
 * Hides the public header/footer on admin routes. Header and Footer are
 * passed in as pre-rendered elements from the (server) root layout rather
 * than imported here directly — Footer fetches settings server-side, and a
 * Client Component can't import and instantiate a Server Component itself,
 * only render one that's been composed in from a server-rendered parent.
 */
export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <div className="min-h-screen bg-cargo-dim">{children}</div>;
  }

  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
