import { NextResponse } from "next/server";
import { z } from "zod";
import { listQuoteRequests } from "@/application/use-cases/list-quote-requests";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { QUOTE_STATUSES } from "@/domain/entities/quote-request";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaQuoteRepository();

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status = QUOTE_STATUSES.find((s) => s === statusParam);
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const result = await listQuoteRequests(repository, { status, page, pageSize: 20 });
  return NextResponse.json(result);
}

const updateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(QUOTE_STATUSES),
});

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 422 });
  }

  const updated = await repository.updateStatus(parsed.data.id, parsed.data.status);
  return NextResponse.json(updated);
}
