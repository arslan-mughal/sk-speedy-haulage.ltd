import { AdminShell } from "@/presentation/components/admin/admin-shell";
import { requireAdminSession } from "@/infrastructure/auth/require-admin-session";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";

const contactRepository = new PrismaContactMessageRepository();
const quoteRepository = new PrismaQuoteRepository();

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminSession();
  const [unreadMessages, quoteStatusCounts, settings] = await Promise.all([
    contactRepository.countUnread(),
    quoteRepository.countByStatus(),
    getSiteSettings(),
  ]);

  return (
    <AdminShell
      brandName={settings.name}
      unreadMessages={unreadMessages}
      newLeads={quoteStatusCounts.NEW}
    >
      {children}
    </AdminShell>
  );
}
