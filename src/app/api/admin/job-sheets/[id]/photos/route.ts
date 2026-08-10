import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { jobPhotoSchema } from "@/application/dto/job-sheet-schema";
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

  const parsed = jobPhotoSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid photo" }, { status: 422 });

  const record = await repository.addPhoto(id, parsed.data.category, parsed.data.dataUrl, parsed.data.caption);
  return NextResponse.json(record, { status: 201 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const photoId = searchParams.get("photoId");
  if (!photoId) return NextResponse.json({ error: "photoId is required" }, { status: 400 });

  const record = await repository.deletePhoto(id, photoId);
  return NextResponse.json(record);
}
