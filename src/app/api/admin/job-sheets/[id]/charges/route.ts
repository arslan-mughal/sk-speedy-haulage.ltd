import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobChargeSchema } from "@/application/dto/job-sheet-schema";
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

  const parsed = jobChargeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid charge" }, { status: 422 });

  const record = await repository.addCharge(id, parsed.data.label, parsed.data.amountPence, parsed.data.note);
  return NextResponse.json(record, { status: 201 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const chargeId = searchParams.get("chargeId");
  if (!chargeId) return NextResponse.json({ error: "chargeId is required" }, { status: 400 });

  const record = await repository.deleteCharge(id, chargeId);
  return NextResponse.json(record);
}
