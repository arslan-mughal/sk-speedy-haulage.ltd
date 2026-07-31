import type { Metadata } from "next";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { QuoteWizard } from "@/presentation/components/quote/quote-wizard";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Get an instant price range for your removal in minutes — pickup and drop-off details, inventory, and any extras.",
};

export default async function QuotePage() {
  const settings = await getSiteSettings();

  return (
    <Section className="pb-24 pt-12">
      <Container className="max-w-3xl">
        <div className="mb-10 text-center">
          <Eyebrow className="justify-center">Instant quote</Eyebrow>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Let&apos;s price up your move
          </h1>
          <p className="mt-3 text-slate">
            Takes about three minutes. No card details, no obligation to book.
          </p>
        </div>

        <QuoteWizard contact={{ phone: settings.phone, email: settings.email }} />
      </Container>
    </Section>
  );
}
