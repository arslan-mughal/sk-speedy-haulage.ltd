import { NextResponse } from "next/server";
import { z } from "zod";
import { listQuoteRequests } from "@/application/use-cases/list-quote-requests";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { QUOTE_STATUSES } from "@/domain/entities/quote-request";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";
import {
  createJobFromQuote,
  JobAlreadyExistsForQuoteError,
} from "@/application/use-cases/create-job-from-quote";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";

const repository = new PrismaQuoteRepository();
const jobRepository = new PrismaJobSheetRepository();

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

  // Booking a lead operationally means "start a job" — auto-create the job
  // sheet right here rather than requiring a separate manual step. The job
  // sheet reuses the lead's own reference as its number (see
  // generateJobNumber in domain/entities/job-sheet.ts), so "SKSR-482913"
  // identifies the move on both records. Idempotent: if a job sheet
  // already exists (e.g. the lead was booked, reverted, and re-booked),
  // silently skip instead of erroring.
  if (parsed.data.status === "BOOKED" && !updated.jobSheet) {
    try {
      await createJobFromQuote(jobRepository, repository, parsed.data.id);
    } catch (error) {
      if (!(error instanceof JobAlreadyExistsForQuoteError)) {
        // Don't fail the status update over this — the lead is booked
        // either way. Log it so the office notices and can create the job
        // sheet manually from /admin/job-sheets if it keeps happening.
        console.error("Failed to auto-create job sheet for booked lead", error);
      }
    }
  }

  // Re-fetch so the response reflects the job sheet just created (or
  // confirms one already existed) — `updated` above predates that.
  const final = (await repository.findById(parsed.data.id)) ?? updated;
  return NextResponse.json(final);
}
