import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { ReviewForm } from "@/presentation/components/review/review-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leave a review",
  robots: { index: false, follow: false }, // one-time customer link, not a page to be indexed
};

const repository = new PrismaReviewRepository();

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const [request, settings] = await Promise.all([repository.findRequestByToken(token), getSiteSettings()]);
  if (!request) notFound();

  if (request.status === "SUBMITTED") {
    return (
      <Section className="pb-24 pt-16">
        <Container className="max-w-lg text-center">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-success/30 bg-success-light p-10">
            <CheckCircle2 className="h-8 w-8 text-success" />
            <h1 className="font-display text-lg font-bold text-ink">You&apos;ve already reviewed this move</h1>
            <p className="max-w-sm text-sm text-ink/70">
              Thanks again for your feedback on job {request.jobNumber} — we really appreciate it.
            </p>
          </div>
        </Container>
      </Section>
    );
  }

  if (request.expiresAt && new Date(request.expiresAt) < new Date()) {
    return (
      <Section className="pb-24 pt-16">
        <Container className="max-w-lg text-center">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink/15 bg-cargo-dim/40 p-10">
            <h1 className="font-display text-lg font-bold text-ink">This review link has expired</h1>
            <p className="max-w-sm text-sm text-ink/70">
              Review links for job {request.jobNumber} are only valid for a little while after the move. Get
              in touch if you&apos;d still like to share your feedback with us.
            </p>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section className="pb-24 pt-16">
      <Container className="max-w-lg">
        <div className="mb-8 text-center">
          <Eyebrow className="justify-center">Your feedback</Eyebrow>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink">
            How was your move with {settings.name}?
          </h1>
          <p className="mt-3 text-slate">
            Hi {request.customerName.split(" ")[0]}, thanks for choosing us. Your feedback helps us recognise the
            crew and improve — it takes under a minute.
          </p>
        </div>

        <ReviewForm token={token} jobNumber={request.jobNumber} />
      </Container>
    </Section>
  );
}
