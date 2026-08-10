import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { services } from "@/lib/content/services-data";
import { serviceIcons } from "@/presentation/components/marketing/service-icons";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { buttonVariants } from "@/presentation/components/ui/button";
import { CtaBand } from "@/presentation/components/marketing/cta-band";
import { TestimonialsSection } from "@/presentation/components/marketing/testimonials-section";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Home removals, office relocation, man & van, packing, storage, disassembly, specialist items and haulage across the UK.",
};

export default function ServicesPage() {
  return (
    <>
      <Section className="border-b border-ink/10 bg-cargo-dim/50 pb-12 pt-14">
        <Container>
          <Eyebrow>Services</Eyebrow>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-extrabold text-ink sm:text-5xl">
            One crew, every part of the move
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate">
            Mix and match — most customers book a full removal plus one or two
            add-ons like packing or storage. Everything below can be added to
            your quote in a couple of taps.
          </p>
        </Container>
      </Section>

      <Section>
        <Container className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {services.map((service) => {
            const Icon = serviceIcons[service.icon];
            return (
              <article
                key={service.slug}
                id={service.slug}
                className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-8"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-route-light text-route-dark">
                  <Icon className="h-6 w-6" />
                </span>
                <h2 className="font-display text-xl font-bold text-ink">{service.title}</h2>
                <p className="text-sm leading-relaxed text-slate">{service.summary}</p>
                <ul className="mt-1 flex flex-col gap-2">
                  {service.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2 text-sm text-ink/80">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-ink/10 bg-cargo-dim/60 p-10 text-center">
            <h2 className="font-display text-2xl font-bold text-ink">
              Not sure which services you need?
            </h2>
            <p className="max-w-md text-sm text-slate">
              Start a quote and select what applies — we&apos;ll only price the
              services you actually pick.
            </p>
            <Link href="/quote" className={buttonVariants({ size: "lg" })}>
              Build my quote <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </Section>

      <TestimonialsSection />

      <CtaBand />
    </>
  );
}
