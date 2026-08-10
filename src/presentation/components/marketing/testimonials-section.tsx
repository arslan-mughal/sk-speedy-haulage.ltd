import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { averageRating } from "@/domain/entities/review";
import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import { StarRatingDisplay } from "@/presentation/components/review/star-rating-display";
import { Quote } from "lucide-react";

const repository = new PrismaReviewRepository();

/**
 * Server component — reads approved + consented reviews straight from the
 * repository (this is a page section, not an API consumer). Renders
 * nothing if there aren't enough reviews yet, so an empty section never
 * ships to a freshly-launched site.
 */
export async function TestimonialsSection({ className }: { className?: string }) {
  const [reviews, summary] = await Promise.all([repository.listPublic(6), repository.publicSummary()]);

  if (reviews.length === 0) return null;

  return (
    <Section className={className}>
      <Container>
        <div className="max-w-xl">
          <Eyebrow>Customer reviews</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            What people say after we move them
          </h2>
          <div className="mt-4 flex items-center gap-3">
            <StarRatingDisplay rating={summary.averageOverall} size="md" />
            <span className="text-sm text-slate">
              {summary.averageOverall.toFixed(1)} out of 5 · from {summary.count} verified move
              {summary.count === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <figure key={review.id} className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-6">
              <Quote className="h-5 w-5 text-amber" aria-hidden="true" />
              <StarRatingDisplay rating={averageRating(review)} />
              {review.comment && (
                <blockquote className="text-sm leading-relaxed text-ink/80">&ldquo;{review.comment}&rdquo;</blockquote>
              )}
              <figcaption className="mt-auto text-xs font-medium text-slate">
                {review.displayName} — verified move
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </Section>
  );
}
