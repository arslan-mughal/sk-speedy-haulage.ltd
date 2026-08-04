import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";
import type { LegalPage } from "@/domain/entities/legal-page";

/**
 * Renders admin-edited plain text safely — no dangerouslySetInnerHTML.
 * Paragraphs are separated by a blank line; single line breaks within a
 * paragraph become <br />. Keeps the admin editor a plain textarea instead
 * of needing a markdown/rich-text pipeline.
 */
function LegalPageBody({ content }: { content: string }) {
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

  return (
    <div className="flex flex-col gap-5">
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="text-[15px] leading-relaxed text-ink/80">
          {paragraph.split("\n").map((line, j, arr) => (
            <span key={j}>
              {line}
              {j < arr.length - 1 && <br />}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

export function LegalPageView({ page }: { page: LegalPage }) {
  return (
    <Section className="pb-24 pt-14">
      <Container>
        <div className="max-w-2xl">
          <Eyebrow>Legal</Eyebrow>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-ink sm:text-5xl">
            {page.title}
          </h1>
          {page.updatedAt && (
            <p className="mt-3 text-sm text-slate">
              Last updated{" "}
              {page.updatedAt.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </div>

        <div className="mt-10 max-w-2xl rounded-2xl border border-ink/10 bg-white p-6 sm:p-10">
          <LegalPageBody content={page.content} />
        </div>
      </Container>
    </Section>
  );
}
