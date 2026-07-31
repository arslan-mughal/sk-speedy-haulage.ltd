import type { Metadata } from "next";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { MessagesTable } from "@/presentation/components/admin/messages-table";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Messages",
  robots: { index: false, follow: false },
};

const repository = new PrismaContactMessageRepository();

export default async function AdminMessagesPage() {
  const records = await repository.list();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Messages</h1>
        <p className="mt-1 text-sm text-slate">{records.length} contact form submissions</p>
      </div>

      <MessagesTable records={records} />
    </div>
  );
}
