import type { Metadata } from "next";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { toTelHref } from "@/lib/format";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { ContactForm } from "@/presentation/components/marketing/contact-form";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Contact",
    description: `Get in touch with the ${settings.name} team — call, email, or send a message.`,
  };
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <Section className="pb-24 pt-14">
      <Container>
        <div className="max-w-xl">
          <Eyebrow>Contact</Eyebrow>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-ink sm:text-5xl">
            Talk to a real person
          </h1>
          <p className="mt-4 text-lg text-slate">
            For a priced quote, the fastest route is our{" "}
            <a href="/quote" className="text-route underline underline-offset-4">
              quote form
            </a>
            . For everything else, we&apos;re here.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col gap-6">
            <a
              href={toTelHref(settings.phone)}
              className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white p-5"
            >
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-route" />
              <div>
                <p className="text-sm font-semibold text-ink">Phone</p>
                <p className="text-sm text-slate">{settings.phone}</p>
              </div>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white p-5"
            >
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-route" />
              <div>
                <p className="text-sm font-semibold text-ink">Email</p>
                <p className="text-sm text-slate">{settings.email}</p>
              </div>
            </a>
            {settings.addressLine1 && (
              <div className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white p-5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-route" />
                <div>
                  <p className="text-sm font-semibold text-ink">Depot</p>
                  <p className="text-sm text-slate">
                    {settings.addressLine1}
                    {(settings.addressLocality || settings.addressPostcode) && <br />}
                    {settings.addressLocality} {settings.addressPostcode}
                  </p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white p-5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-route" />
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-ink">Hours</p>
                {settings.hours.map((h) => (
                  <p key={h.days} className="text-sm text-slate">
                    <span className="text-ink/70">{h.days}:</span> {h.time}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white p-8">
            <ContactForm />
          </div>
        </div>
      </Container>
    </Section>
  );
}
