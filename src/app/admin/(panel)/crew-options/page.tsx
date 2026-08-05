import type { Metadata } from "next";
import { crewOptionRepository } from "@/infrastructure/repositories/crew-option-repository";
import { CrewOptionsManager } from "@/presentation/components/admin/crew-options-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Crew & Van Options",
  robots: { index: false, follow: false },
};

export default async function AdminCrewOptionsPage() {
  const options = await crewOptionRepository.listAll();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Crew &amp; van options</h1>
        <p className="mt-1 text-sm text-slate">
          Manage the crew/van size choices shown on the &ldquo;Move Details&rdquo; step of the
          quote form — e.g. &ldquo;1 Man + Van&rdquo;, &ldquo;2 Man + Van&rdquo;, &ldquo;Self
          Loading&rdquo;. Add, rename, hide, or reorder options here; changes apply to the public
          quote form immediately.
        </p>
      </div>

      <CrewOptionsManager initialOptions={options} />
    </div>
  );
}
