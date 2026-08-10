import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobTimeLogSchema } from "@/application/dto/job-sheet-schema";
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

  const parsed = jobTimeLogSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid time log entry" }, { status: 422 });

  const record =
    parsed.data.action === "clockIn"
      ? await repository.clockIn(id, parsed.data.crewId, parsed.data.stage, parsed.data.notes)
      : await repository.clockOut(id, parsed.data.timeLogId, parsed.data.notes);

  return NextResponse.json(record);
}
