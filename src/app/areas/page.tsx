import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { areaRegions, tierLabels } from "@/lib/content/areas-data";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { Badge } from "@/presentation/components/ui/badge";
import { CtaBand } from "@/presentation/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "Areas We Cover",
  description:
    "Removals and haulage across the West Midlands as our core area, with regular routes and UK-wide coverage by arrangement.",
};

const tierTone = {
  core: "success",
  extended: "route",
  nationwide: "amber",
} as const;

export default function AreasPage() {
  return (
    <>
      <Section className="border-b border-ink/10 bg-cargo-dim/50 pb-12 pt-14">
        <Container>
          <Eyebrow>Areas covered</Eyebrow>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-extrabold text-ink sm:text-5xl">
            Based in the West Midlands, moving the whole country
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate">
            Core coverage gets you the fastest availability and tightest
            pricing. Everything else is a regular route or a booking away.
          </p>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {areaRegions.map((region) => (
              <div
                key={region.region}
                className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-route" />
                    <h2 className="font-display text-lg font-bold text-ink">
                      {region.region}
                    </h2>
                  </div>
                  <Badge tone={tierTone[region.tier]}>{tierLabels[region.tier]}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {region.towns.map((town) => (
                    <span
                      key={town}
                      className="rounded-full bg-cargo-dim px-3 py-1.5 text-sm text-ink/75"
                    >
                      {town}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm text-slate">
            Don&apos;t see your town listed? We still cover most of the UK for
            full house and office removals — get a quote and let us know your
            postcode.
          </p>
        </Container>
      </Section>

      <CtaBand />
    </>
  );
}
