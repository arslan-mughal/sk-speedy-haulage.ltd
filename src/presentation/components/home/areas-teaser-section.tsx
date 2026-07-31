import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { areaRegions } from "@/lib/content/areas-data";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { buttonVariants } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

export function AreasTeaserSection() {
  return (
    <Section className="bg-ink text-cargo">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <Eyebrow className="text-amber">Coverage</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
              Wherever you&apos;re headed in the UK
            </h2>
          </div>
          <Link
            href="/areas"
            className={cn(buttonVariants({ variant: "dark" }), "border border-cargo/20")}
          >
            See all areas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {areaRegions.flatMap((r) => r.towns).map((town) => (
            <span
              key={town}
              className="rounded-full border border-cargo/15 px-4 py-2 text-sm text-cargo/80"
            >
              {town}
            </span>
          ))}
        </div>
      </Container>
    </Section>
  );
}
