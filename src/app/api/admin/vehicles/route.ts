import { NextResponse } from "next/server";
import { PrismaVehicleRepository } from "@/infrastructure/repositories/prisma-vehicle-repository";
import { vehicleFormSchema } from "@/application/dto/vehicle-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaVehicleRepository();

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const records = await repository.list();
  return NextResponse.json({ records });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = vehicleFormSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid vehicle", issues: parsed.error.issues }, { status: 422 });

  const record = await repository.create(parsed.data);
  return NextResponse.json(record, { status: 201 });
}
