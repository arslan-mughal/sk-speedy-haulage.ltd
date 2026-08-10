import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobChecklistUpdateSchema } from "@/application/dto/job-sheet-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaJobSheetRepository();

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

  const parsed = jobChecklistUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid checklist" }, { status: 422 });

  const record = await repository.updateChecklist(id, parsed.data.checklist);
  return NextResponse.json(record);
}
