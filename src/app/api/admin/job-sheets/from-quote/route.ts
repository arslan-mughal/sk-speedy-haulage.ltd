import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createJobFromQuote,
  QuoteNotFoundError,
  JobAlreadyExistsForQuoteError,
} from "@/application/use-cases/create-job-from-quote";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { jobSheetUpdateSchema } from "@/application/dto/job-sheet-schema";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const jobRepository = new PrismaJobSheetRepository();
const quoteRepository = new PrismaQuoteRepository();

const bodySchema = z.object({
  quoteRequestId: z.string().min(1),
  extra: jobSheetUpdateSchema.optional(),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 422 });
  }

  try {
    const record = await createJobFromQuote(
      jobRepository,
      quoteRepository,
      parsed.data.quoteRequestId,
      parsed.data.extra ?? {}
    );
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    if (error instanceof QuoteNotFoundError) {
      return NextResponse.json({ error: "Quote request not found" }, { status: 404 });
    }
    if (error instanceof JobAlreadyExistsForQuoteError) {
      return NextResponse.json({ error: "A job sheet already exists for this quote" }, { status: 409 });
    }
    console.error("Failed to create job from quote", error);
    return NextResponse.json({ error: "Failed to create job sheet" }, { status: 500 });
  }
}
