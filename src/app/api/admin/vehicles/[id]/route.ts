import { NextResponse } from "next/server";
import { PrismaVehicleRepository } from "@/infrastructure/repositories/prisma-vehicle-repository";
import { vehicleUpdateSchema } from "@/application/dto/vehicle-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaVehicleRepository();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = vehicleUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 422 });

  const record = await repository.update(id, parsed.data);
  return NextResponse.json(record);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  await repository.delete(id);
  return NextResponse.json({ ok: true });
}
