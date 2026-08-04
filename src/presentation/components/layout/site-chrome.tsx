"use client";

import { usePathname } from "next/navigation";
import { BackToTopButton } from "@/presentation/components/marketing/back-to-top-button";
import { CookieConsentBanner } from "@/presentation/components/marketing/cookie-consent-banner";

/**
 * Hides the public header/footer/floating buttons on admin routes. Header,
 * Footer, and WhatsAppButton are passed in as pre-rendered elements from the
 * (server) root layout rather than imported here directly — they fetch
 * settings server-side, and a Client Component can't import and instantiate
 * a Server Component itself, only render one that's been composed in from a
 * server-rendered parent. BackToTopButton needs no data, so it's imported
 * directly like any other client component.
 */
export function SiteChrome({
  header,
  footer,
  whatsapp,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  whatsapp: React.ReactNode;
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
      {whatsapp}
      <BackToTopButton />
      <CookieConsentBanner />
    </>
  );
}
