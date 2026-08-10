import type { Metadata } from "next";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { listQuoteRequests } from "@/application/use-cases/list-quote-requests";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { QUOTE_STATUSES, type QuoteStatus } from "@/domain/entities/quote-request";
import { statusConfig } from "@/presentation/components/admin/status-badge";
import { LeadsTable } from "@/presentation/components/admin/leads-table";
import { Pagination } from "@/presentation/components/admin/pagination";
import { TabList, TabLink } from "@/presentation/components/ui/tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leads",
  robots: { index: false, follow: false },
};

const repository = new PrismaQuoteRepository();
const PAGE_SIZE = 10;

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const { status: statusParam, page: pageParam } = await searchParams;
  const status = QUOTE_STATUSES.find((s) => s === statusParam);
  const page = Math.max(1, Number(pageParam) || 1);

  const { records, total } = await listQuoteRequests(repository, {
    status,
    page,
    pageSize: PAGE_SIZE,
  });
  const customFieldsCatalog = await customFieldRepository.listAll();

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (targetPage > 1) params.set("page", String(targetPage));
    const query = params.toString();
    return `/admin/leads${query ? `?${query}` : ""}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Leads</h1>
        <p className="mt-1 text-sm text-slate">{total} matching quote requests</p>
      </div>

      <TabList label="Filter leads by status">
        <TabLink href="/admin/leads" active={!status}>
          All
        </TabLink>
        {QUOTE_STATUSES.map((s: QuoteStatus) => (
          <TabLink key={s} href={`/admin/leads?status=${s}`} active={status === s}>
            {statusConfig[s].label}
          </TabLink>
        ))}
      </TabList>

      <LeadsTable key={`${status ?? "all"}-${page}`} records={records} customFieldsCatalog={customFieldsCatalog} />

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
