import type { Metadata } from "next";
import Link from "next/link";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { MessagesTable } from "@/presentation/components/admin/messages-table";
import { Pagination } from "@/presentation/components/admin/pagination";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Messages",
  robots: { index: false, follow: false },
};

const repository = new PrismaContactMessageRepository();
const PAGE_SIZE = 10;

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; page?: string }>;
}) {
  const { filter: filterParam, page: pageParam } = await searchParams;
  const unreadOnly = filterParam === "unread";
  const page = Math.max(1, Number(pageParam) || 1);

  const [{ records, total }, unreadCount] = await Promise.all([
    repository.list({ unreadOnly, page, pageSize: PAGE_SIZE }),
    repository.countUnread(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    if (unreadOnly) params.set("filter", "unread");
    if (targetPage > 1) params.set("page", String(targetPage));
    const query = params.toString();
    return `/admin/messages${query ? `?${query}` : ""}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Messages</h1>
        <p className="mt-1 text-sm text-slate">{total} contact form submissions</p>
      </div>

      <div className="flex gap-2">
        <Link
          href="/admin/messages"
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium",
            !unreadOnly ? "bg-ink text-cargo" : "border border-ink/10 bg-white text-ink/70"
          )}
        >
          All
        </Link>
        <Link
          href="/admin/messages?filter=unread"
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium",
            unreadOnly ? "bg-ink text-cargo" : "border border-ink/10 bg-white text-ink/70"
          )}
        >
          Unread {unreadCount > 0 && `(${unreadCount})`}
        </Link>
      </div>

      <MessagesTable
        key={`${unreadOnly ? "unread" : "all"}-${page}`}
        records={records}
        emptyMessage={unreadOnly ? "No unread messages." : "No messages yet."}
      />

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
