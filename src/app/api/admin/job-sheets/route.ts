import { NextResponse } from "next/server";
import { createJobSheet } from "@/application/use-cases/create-job-sheet";
import { listJobSheets } from "@/application/use-cases/list-job-sheets";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobSheetFormSchema } from "@/application/dto/job-sheet-schema";
import { JOB_STATUSES } from "@/domain/entities/job-sheet";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaJobSheetRepository();

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status = JOB_STATUSES.find((s) => s === statusParam);
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const result = await listJobSheets(repository, { status, page, pageSize: 20 });
  return NextResponse.json(result);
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

  const parsed = jobSheetFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid job sheet", issues: parsed.error.issues }, { status: 422 });
  }

  const record = await createJobSheet(repository, parsed.data);
  return NextResponse.json(record, { status: 201 });
}
