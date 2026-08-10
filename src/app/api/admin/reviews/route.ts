import { NextResponse } from "next/server";
import { listReviews } from "@/application/use-cases/list-reviews";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { REVIEW_STATUSES } from "@/domain/entities/review";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaReviewRepository();

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status = REVIEW_STATUSES.find((s) => s === statusParam);
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const result = await listReviews(repository, { status, page, pageSize: 20 });
  return NextResponse.json(result);
}
