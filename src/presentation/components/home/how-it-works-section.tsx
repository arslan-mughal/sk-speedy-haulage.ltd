import { Section, Container, Eyebrow } from "@/presentation/components/ui/layout-primitives";

const steps = [
  {
    number: "01",
    title: "Get your instant quote",
    description:
      "Answer a few questions about both addresses and what's moving. Takes about three minutes.",
  },
  {
    number: "02",
    title: "We confirm the details",
    description:
      "A real person checks access, timing and anything unusual, then locks in your price.",
  },
  {
    number: "03",
    title: "Moving day",
    description:
      "Your crew arrives on time, protects your floors and furniture, and gets to work.",
  },
  {
    number: "04",
    title: "Settle in",
    description:
      "Everything unloaded and placed where you want it. We're a call away if anything comes up.",
  },
];

export function HowItWorksSection() {
  return (
    <Section className="bg-cargo-dim/50">
      <Container>
        <div className="max-w-xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Four steps, start to finish
          </h2>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.number} className="flex flex-col gap-3">
              <span className="font-mono text-sm font-medium text-amber-dark">
                {step.number}
              </span>
              <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
