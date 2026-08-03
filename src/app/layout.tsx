import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { SiteChrome } from "@/presentation/components/layout/site-chrome";
import { Header } from "@/presentation/components/layout/header";
import { Footer } from "@/presentation/components/layout/footer";
import { WhatsAppButton } from "@/presentation/components/marketing/whatsapp-button";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: ["600", "700", "800"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex-sans",
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "500"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = `${settings.fullName} | UK Removals & Haulage`;

  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: `%s | ${settings.name}` },
    description: settings.description,
    keywords: [
      "removals company UK",
      "house removals",
      "office relocation",
      "man and van",
      "haulage UK",
      "removal quote",
    ],
    openGraph: {
      type: "website",
      locale: "en_GB",
      url: siteConfig.url,
      siteName: settings.fullName,
      title,
      description: settings.description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.description,
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#14213D",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    name: settings.fullName,
    image: `${siteConfig.url}/og-image.jpg`,
    telephone: settings.phone,
    email: settings.email,
    url: siteConfig.url,
    ...(settings.addressLine1 && {
      address: {
        "@type": "PostalAddress",
        streetAddress: settings.addressLine1,
        addressLocality: settings.addressLocality,
        postalCode: settings.addressPostcode,
        addressCountry: "GB",
      },
    }),
    areaServed: "GB",
    openingHoursSpecification: settings.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      description: h.time,
    })),
  };

  return (
    <html lang="en-GB" className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteChrome header={<Header settings={settings} />} footer={<Footer />} whatsapp={<WhatsAppButton />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
