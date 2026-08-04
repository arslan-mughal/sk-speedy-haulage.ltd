import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { toTelHref } from "@/lib/format";
import { services } from "@/lib/content/services-data";
import { Container } from "@/presentation/components/ui/layout-primitives";
import { CookiePreferencesLink } from "@/presentation/components/marketing/cookie-consent-banner";

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.5-3H13.5V8.5c0-.9.25-1.5 1.53-1.5H16.5V4.35C16.2 4.3 15.3 4.2 14.25 4.2c-2.2 0-3.75 1.35-3.75 3.83V10.5H8v3h2.5V21h3Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export async function Footer() {
  const settings = await getSiteSettings();
  const phoneHref = toTelHref(settings.phone);

  return (
    <footer className="border-t border-ink/10 bg-ink text-cargo">
      <Container className="grid grid-cols-1 gap-12 py-16 md:grid-cols-4">
        <div className="flex flex-col gap-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle cx="14" cy="14" r="12" stroke="#FAFAF7" strokeWidth="2" />
              <circle cx="14" cy="14" r="4" fill="#F2A900" />
            </svg>
            <span className="font-display text-lg font-extrabold">{settings.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-cargo/60">{settings.tagline}</p>
          <div className="flex gap-3 pt-1">
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                className="rounded-full border border-cargo/20 p-2 text-cargo/70 hover:border-amber hover:text-amber"
                aria-label="Facebook"
              >
                <FacebookIcon />
              </a>
            )}
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                className="rounded-full border border-cargo/20 p-2 text-cargo/70 hover:border-amber hover:text-amber"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="label-eyebrow text-xs text-cargo/50">Services</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            {services.slice(0, 6).map((service) => (
              <li key={service.slug}>
                <Link href="/services" className="text-sm text-cargo/75 hover:text-amber">
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="label-eyebrow text-xs text-cargo/50">Company</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-cargo/75 hover:text-amber">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/quote" className="text-sm text-cargo/75 hover:text-amber">
                Get a quote
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="label-eyebrow text-xs text-cargo/50">Talk to us</h3>
          <ul className="mt-4 flex flex-col gap-3">
            <li>
              <a
                href={phoneHref}
                className="flex items-center gap-2.5 text-sm text-cargo/75 hover:text-amber"
              >
                <Phone className="h-4 w-4 shrink-0" /> {settings.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 text-sm text-cargo/75 hover:text-amber"
              >
                <Mail className="h-4 w-4 shrink-0" /> {settings.email}
              </a>
            </li>
            {settings.addressLine1 && (
              <li className="flex items-start gap-2.5 text-sm text-cargo/75">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {settings.addressLine1}
                  {settings.addressLocality ? `, ${settings.addressLocality}` : ""}
                  {settings.addressPostcode ? ` ${settings.addressPostcode}` : ""}
                </span>
              </li>
            )}
          </ul>
        </div>
      </Container>

      <div className="border-t border-cargo/10 py-6">
        <Container className="flex flex-col items-center justify-between gap-3 text-xs text-cargo/50 md:flex-row">
          <span>
            &copy; {new Date().getFullYear()} {settings.fullName}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-amber">
              Privacy Policy
            </Link>
            <Link href="/terms-conditions" className="hover:text-amber">
              Terms &amp; Conditions
            </Link>
            <Link href="/cookie-policy" className="hover:text-amber">
              Cookie Policy
            </Link>
            <CookiePreferencesLink />
          </div>
          <span className="font-mono">Registered in England &amp; Wales</span>
        </Container>
      </div>
    </footer>
  );
}
