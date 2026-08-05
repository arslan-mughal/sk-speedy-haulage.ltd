import type { Metadata } from "next";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { crewOptionRepository } from "@/infrastructure/repositories/crew-option-repository";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { QuoteWizard } from "@/presentation/components/quote/quote-wizard";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Tell us about your move — pickup and drop-off details, inventory, and any extras — and our team will get back to you with a quote.",
};

export default async function QuotePage() {
  const [settings, crewOptions] = await Promise.all([
    getSiteSettings(),
    crewOptionRepository.listEnabled(),
  ]);

  return (
    <Section className="pb-24 pt-12">
      <Container className="max-w-3xl">
        <div className="mb-10 text-center">
          <Eyebrow className="justify-center">Request a quote</Eyebrow>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Tell us about your move
          </h1>
          <p className="mt-3 text-slate">
            Takes about three minutes. We&apos;ll be in touch with a quote — no card details, no
            obligation to book.
          </p>
        </div>

        <QuoteWizard
          contact={{ phone: settings.phone, email: settings.email, whatsappNumber: settings.whatsappNumber }}
          crewOptions={crewOptions.map((o) => ({
            value: o.value,
            label: o.label,
            description: o.description,
          }))}
        />
      </Container>
    </Section>
  );
}
