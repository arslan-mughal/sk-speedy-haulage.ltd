import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { toTelHref } from "@/lib/format";
import { Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { buttonVariants } from "@/presentation/components/ui/button";
import { StatTag } from "@/presentation/components/ui/stat-tag";
import { RouteLineHero } from "@/presentation/components/home/route-line-hero";
import { cn } from "@/lib/utils";

export async function HeroSection() {
  const settings = await getSiteSettings();

  return (
    <section className="border-b border-ink/10 bg-linear-to-b from-cargo-dim to-cargo">
      <Container className="grid grid-cols-1 items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-6">
          <Eyebrow>UK Removals &amp; Haulage</Eyebrow>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] text-ink sm:text-5xl">
            Every move, mapped and handled with care.
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-slate">
            Tell us the pickup, the drop-off, and what needs moving — get a real
            price range in minutes, no call needed. Book when you&apos;re ready.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/quote" className={buttonVariants({ size: "lg" })}>
              Get an instant quote <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`https://wa.me/${settings.phone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              <MessageSquare className="h-4 w-4" /> Message on WhatsApp
            </a>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-ink/10 pt-6 sm:grid-cols-3 sm:gap-6">
            <StatTag label="Coverage" value="England · Scotland · Wales" />
            <StatTag label="Fleet" value="SWB van – 7.5T lorry" />
            <StatTag label="Response" value="Same-day quote" />
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <RouteLineHero />
        </div>
      </Container>
    </section>
  );
}
