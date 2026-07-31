import type { Metadata } from "next";
import Link from "next/link";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { listQuoteRequests } from "@/application/use-cases/list-quote-requests";
import { QUOTE_STATUSES, type QuoteStatus } from "@/domain/entities/quote-request";
import { statusConfig } from "@/presentation/components/admin/status-badge";
import { LeadsTable } from "@/presentation/components/admin/leads-table";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leads",
  robots: { index: false, follow: false },
};

const repository = new PrismaQuoteRepository();

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: statusParam } = await searchParams;
  const status = QUOTE_STATUSES.find((s) => s === statusParam);

  const { records, total } = await listQuoteRequests(repository, {
    status,
    page: 1,
    pageSize: 50,
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Leads</h1>
        <p className="mt-1 text-sm text-slate">{total} matching quote requests</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/leads"
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium",
            !status ? "bg-ink text-cargo" : "bg-white text-ink/70 border border-ink/10"
          )}
        >
          All
        </Link>
        {QUOTE_STATUSES.map((s: QuoteStatus) => (
          <Link
            key={s}
            href={`/admin/leads?status=${s}`}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              status === s ? "bg-ink text-cargo" : "bg-white text-ink/70 border border-ink/10"
            )}
          >
            {statusConfig[s].label}
          </Link>
        ))}
      </div>

      <LeadsTable key={status ?? "all"} records={records} />
    </div>
  );
}
