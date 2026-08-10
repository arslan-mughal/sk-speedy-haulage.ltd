import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { listJobSheets } from "@/application/use-cases/list-job-sheets";
import { JOB_STATUSES, type JobStatus } from "@/domain/entities/job-sheet";
import { jobStatusConfig } from "@/presentation/components/admin/job-status-badge";
import { JobSheetsTable } from "@/presentation/components/admin/job-sheets-table";
import { Pagination } from "@/presentation/components/admin/pagination";
import { Button } from "@/presentation/components/ui/button";
import { TabList, TabLink } from "@/presentation/components/ui/tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Job Sheets",
  robots: { index: false, follow: false },
};

const repository = new PrismaJobSheetRepository();
const PAGE_SIZE = 10;

export default async function AdminJobSheetsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const { status: statusParam, page: pageParam } = await searchParams;
  const status = JOB_STATUSES.find((s) => s === statusParam);
  const page = Math.max(1, Number(pageParam) || 1);

  const { records, total } = await listJobSheets(repository, { status, page, pageSize: PAGE_SIZE });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (targetPage > 1) params.set("page", String(targetPage));
    const query = params.toString();
    return `/admin/job-sheets${query ? `?${query}` : ""}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Job Sheets</h1>
          <p className="mt-1 text-sm text-slate">{total} job sheets</p>
        </div>
        <Link href="/admin/job-sheets/new">
          <Button size="sm">
            <Plus className="h-4 w-4 shrink-0" />
            New job sheet
          </Button>
        </Link>
      </div>

      <TabList label="Filter job sheets by status">
        <TabLink href="/admin/job-sheets" active={!status}>
          All
        </TabLink>
        {JOB_STATUSES.map((s: JobStatus) => (
          <TabLink key={s} href={`/admin/job-sheets?status=${s}`} active={status === s}>
            {jobStatusConfig[s].label}
          </TabLink>
        ))}
      </TabList>

      <JobSheetsTable key={`${status ?? "all"}-${page}`} records={records} />

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
