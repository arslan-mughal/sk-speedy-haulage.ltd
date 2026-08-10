import { AdminShell } from "@/presentation/components/admin/admin-shell";
import { requireAdminSession } from "@/infrastructure/auth/require-admin-session";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { PrismaInvoiceRepository } from "@/infrastructure/repositories/prisma-invoice-repository";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";

const contactRepository = new PrismaContactMessageRepository();
const quoteRepository = new PrismaQuoteRepository();
const jobSheetRepository = new PrismaJobSheetRepository();
const invoiceRepository = new PrismaInvoiceRepository();
const reviewRepository = new PrismaReviewRepository();

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminSession();
  const [unreadMessages, quoteStatusCounts, jobStatusCounts, overdueInvoices, pendingReviews, settings] =
    await Promise.all([
      contactRepository.countUnread(),
      quoteRepository.countByStatus(),
      jobSheetRepository.countByStatus(),
      invoiceRepository.countOverdue(),
      reviewRepository.countPending(),
      getSiteSettings(),
    ]);

  return (
    <AdminShell
      brandName={settings.name}
      unreadMessages={unreadMessages}
      newLeads={quoteStatusCounts.NEW}
      newJobSheets={jobStatusCounts.DRAFT}
      overdueInvoices={overdueInvoices}
      pendingReviews={pendingReviews}
    >
      {children}
    </AdminShell>
  );
}
