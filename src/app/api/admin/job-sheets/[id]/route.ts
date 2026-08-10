import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobSheetUpdateSchema } from "@/application/dto/job-sheet-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaJobSheetRepository();

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const record = await repository.findById(id);
  if (!record) return NextResponse.json({ error: "Job sheet not found" }, { status: 404 });
  return NextResponse.json(record);
}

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

  const parsed = jobSheetUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update", issues: parsed.error.issues }, { status: 422 });
  }

  const record = await repository.update(id, parsed.data);
  return NextResponse.json(record);
}
