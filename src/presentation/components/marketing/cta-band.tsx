import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { toTelHref } from "@/lib/format";
import { Container } from "@/presentation/components/ui/layout-primitives";
import { buttonVariants } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

export async function CtaBand() {
  const settings = await getSiteSettings();

  return (
    <section className="bg-amber">
      <Container className="flex flex-col items-center gap-6 py-14 text-center">
        <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Ready to get moving?
        </h2>
        <p className="max-w-md text-sm text-ink/80">
          Get a firm price range in minutes, or speak to the team if your move
          has anything unusual about it.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/quote" className={cn(buttonVariants({ variant: "dark", size: "lg" }))}>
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
      </Container>
    </section>
  );
}
