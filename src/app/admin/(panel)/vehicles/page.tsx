import type { Metadata } from "next";
import { PrismaVehicleRepository } from "@/infrastructure/repositories/prisma-vehicle-repository";
import { VehicleManager } from "@/presentation/components/admin/vehicle-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vehicles",
  robots: { index: false, follow: false },
};

const repository = new PrismaVehicleRepository();

export default async function AdminVehiclesPage() {
  const vehicles = await repository.list();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Vehicles</h1>
        <p className="mt-1 text-sm text-slate">Manage the fleet available to assign to job sheets.</p>
      </div>
      <VehicleManager initialVehicles={vehicles} />
    </div>
  );
}
