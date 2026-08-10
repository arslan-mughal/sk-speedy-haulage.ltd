import type { Metadata } from "next";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { listReviews } from "@/application/use-cases/list-reviews";
import { REVIEW_STATUSES, type ReviewStatus } from "@/domain/entities/review";
import { ReviewsList } from "@/presentation/components/admin/reviews-list";
import { Pagination } from "@/presentation/components/admin/pagination";
import { TabList, TabLink } from "@/presentation/components/ui/tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews",
  robots: { index: false, follow: false },
};

const repository = new PrismaReviewRepository();
const PAGE_SIZE = 20;

const statusLabels: Record<ReviewStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const { status: statusParam, page: pageParam } = await searchParams;
  const status = REVIEW_STATUSES.find((s) => s === statusParam) ?? "PENDING";
  const page = Math.max(1, Number(pageParam) || 1);

  const { records, total } = await listReviews(repository, { status, page, pageSize: PAGE_SIZE });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    params.set("status", status);
    if (targetPage > 1) params.set("page", String(targetPage));
    return `/admin/reviews?${params.toString()}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Reviews</h1>
        <p className="mt-1 text-sm text-slate">
          {total} {statusLabels[status].toLowerCase()} review{total === 1 ? "" : "s"} — only approved reviews appear on the website.
        </p>
      </div>

      <TabList label="Filter reviews by status">
        {REVIEW_STATUSES.map((s) => (
          <TabLink key={s} href={`/admin/reviews?status=${s}`} active={status === s}>
            {statusLabels[s]}
          </TabLink>
        ))}
      </TabList>

      <ReviewsList key={`${status}-${page}`} records={records} />

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
