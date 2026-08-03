import { NextResponse } from "next/server";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const quoteRepository = new PrismaQuoteRepository();
const contactRepository = new PrismaContactMessageRepository();

/**
 * Lightweight endpoint the admin shell polls to keep the Leads/Messages
 * sidebar badges current without a full page refresh.
 */
export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const [unreadMessages, quoteStatusCounts] = await Promise.all([
    contactRepository.countUnread(),
    quoteRepository.countByStatus(),
  ]);

  return NextResponse.json({
    unreadMessages,
    newLeads: quoteStatusCounts.NEW,
  });
}
