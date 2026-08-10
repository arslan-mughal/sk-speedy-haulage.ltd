import type { Metadata } from "next";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { listQuoteRequests } from "@/application/use-cases/list-quote-requests";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { LeadsTable } from "@/presentation/components/admin/leads-table";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

const repository = new PrismaQuoteRepository();
const contactRepository = new PrismaContactMessageRepository();

export default async function AdminDashboardPage() {
  const [{ records }, counts, unreadMessages, customFieldsCatalog] = await Promise.all([
    listQuoteRequests(repository, { page: 1, pageSize: 5 }),
    repository.countByStatus(),
    contactRepository.countUnread(),
    customFieldRepository.listAll(),
  ]);

  const totalLeads = Object.values(counts).reduce((sum, n) => sum + n, 0);

  const statCards = [
    { label: "New", value: counts.NEW },
    { label: "Contacted", value: counts.CONTACTED },
    { label: "Quoted", value: counts.QUOTED },
    { label: "Booked", value: counts.BOOKED },
    { label: "Unread messages", value: unreadMessages },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-slate">{totalLeads} quote requests total</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-ink/10 bg-white p-5">
            <p className="label-eyebrow text-xs text-slate">{card.label}</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-ink">{card.value}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-4 font-display text-lg font-bold text-ink">Recent leads</h2>
        <LeadsTable records={records} customFieldsCatalog={customFieldsCatalog} />
      </div>
    </div>
  );
}
