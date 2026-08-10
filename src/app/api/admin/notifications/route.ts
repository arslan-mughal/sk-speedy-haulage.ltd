import { NextResponse } from "next/server";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const quoteRepository = new PrismaQuoteRepository();
const contactRepository = new PrismaContactMessageRepository();
const jobSheetRepository = new PrismaJobSheetRepository();
const invoiceRepository = new PrismaInvoiceRepository();
const reviewRepository = new PrismaReviewRepository();

/**
 * Lightweight endpoint the admin shell polls to keep every sidebar badge
 * current without a full page refresh — Leads, Messages, Job sheets,
 * Invoices, and Reviews.
 */
export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const [unreadMessages, quoteStatusCounts, jobStatusCounts, overdueInvoices, pendingReviews] =
    await Promise.all([
      contactRepository.countUnread(),
      quoteRepository.countByStatus(),
      jobSheetRepository.countByStatus(),
      invoiceRepository.countOverdue(),
      reviewRepository.countPending(),
    ]);

  return NextResponse.json({
    unreadMessages,
    newLeads: quoteStatusCounts.NEW,
    // Freshly-converted job sheets (from a booked lead, or created from
    // scratch) that haven't been scheduled yet — the job-sheet equivalent
    // of a "new" lead needing the office's attention.
    newJobSheets: jobStatusCounts.DRAFT,
    overdueInvoices,
    pendingReviews,
  });
}
