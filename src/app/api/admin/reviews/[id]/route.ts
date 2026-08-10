import { NextResponse } from "next/server";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { reviewModerationSchema } from "@/application/dto/review-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaReviewRepository();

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

  const parsed = reviewModerationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 422 });

  const record = await repository.updateStatus(id, parsed.data.status);
  return NextResponse.json(record);
}
