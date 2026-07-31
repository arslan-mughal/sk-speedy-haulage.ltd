import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { services } from "@/lib/content/services-data";
import { serviceIcons } from "@/presentation/components/marketing/service-icons";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { buttonVariants } from "@/presentation/components/ui/button";

export function ServicesPreviewSection() {
  return (
    <Section>
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <Eyebrow>What we do</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
              Removals and haulage, covered end to end
            </h2>
          </div>
          <Link href="/services" className={buttonVariants({ variant: "outline" })}>
            All services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((service) => {
            const Icon = serviceIcons[service.icon];
            return (
              <div
                key={service.slug}
                className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-6 transition-shadow hover:shadow-lg hover:shadow-ink/5"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-route-light text-route-dark">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-ink">{service.title}</h3>
                <p className="text-sm leading-relaxed text-slate">{service.summary}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
