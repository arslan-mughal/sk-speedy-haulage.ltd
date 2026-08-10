import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { PrismaCrewRepository } from "@/infrastructure/repositories/prisma-crew-repository";
import { PrismaVehicleRepository } from "@/infrastructure/repositories/prisma-vehicle-repository";
import { PrismaCustomFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { JobSheetDetail } from "@/presentation/components/admin/job-sheet-detail";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Job Sheet",
  robots: { index: false, follow: false },
};

const jobRepository = new PrismaJobSheetRepository();
const crewRepository = new PrismaCrewRepository();
const vehicleRepository = new PrismaVehicleRepository();
const customFieldRepository = new PrismaCustomFieldRepository();

export default async function JobSheetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [job, crewOptions, vehicleOptions, customFieldsCatalog] = await Promise.all([
    jobRepository.findById(id),
    crewRepository.list(),
    vehicleRepository.list(),
    customFieldRepository.listAll(),
  ]);

  if (!job) notFound();

  return (
    <JobSheetDetail
      initialJob={job}
      crewOptions={crewOptions}
      vehicleOptions={vehicleOptions}
      customFieldsCatalog={customFieldsCatalog}
    />
  );
}
