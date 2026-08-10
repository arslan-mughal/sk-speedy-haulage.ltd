import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobCrewAssignSchema } from "@/application/dto/job-sheet-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaJobSheetRepository();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = jobCrewAssignSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid crew assignment" }, { status: 422 });

  const record = await repository.assignCrew(id, parsed.data.crewId, parsed.data.role);
  return NextResponse.json(record);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const crewId = searchParams.get("crewId");
  if (!crewId) return NextResponse.json({ error: "crewId is required" }, { status: 400 });

  const record = await repository.unassignCrew(id, crewId);
  return NextResponse.json(record);
}
