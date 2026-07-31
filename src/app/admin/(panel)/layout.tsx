import { AdminShell } from "@/presentation/components/admin/admin-shell";
import { requireAdminSession } from "@/infrastructure/auth/require-admin-session";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";

const contactRepository = new PrismaContactMessageRepository();

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminSession();
  const [unreadMessages, settings] = await Promise.all([
    contactRepository.countUnread(),
    getSiteSettings(),
  ]);

  return (
    <AdminShell brandName={settings.name} unreadMessages={unreadMessages}>
      {children}
    </AdminShell>
  );
}
