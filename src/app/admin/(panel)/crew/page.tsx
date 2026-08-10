import type { Metadata } from "next";
import { PrismaCrewRepository } from "@/infrastructure/repositories/prisma-crew-repository";
import { CrewManager } from "@/presentation/components/admin/crew-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Crew",
  robots: { index: false, follow: false },
};

const repository = new PrismaCrewRepository();

export default async function AdminCrewPage() {
  const crew = await repository.list();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Crew</h1>
        <p className="mt-1 text-sm text-slate">Manage removals crew available to assign to job sheets.</p>
      </div>
      <CrewManager initialCrew={crew} />
    </div>
  );
}
