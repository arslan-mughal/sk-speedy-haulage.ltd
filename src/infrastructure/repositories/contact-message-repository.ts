import { prisma } from "@/infrastructure/db/prisma";
import type {
  ContactMessageRepository,
  SaveContactMessageArgs,
  ListContactMessagesArgs,
  ListContactMessagesResult,
} from "@/application/ports/contact-message-repository";
import type { ContactMessageRecord } from "@/domain/entities/contact-message";
import type { ContactMessage as PrismaContactMessage } from "@prisma/client";

function toRecord(row: PrismaContactMessage): ContactMessageRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    message: row.message,
    read: row.read,
    createdAt: row.createdAt.toISOString(),
  };
}

export class PrismaContactMessageRepository implements ContactMessageRepository {
  async save(args: SaveContactMessageArgs): Promise<ContactMessageRecord> {
    const row = await prisma.contactMessage.create({ data: args });
    return toRecord(row);
  }

  async list(args?: ListContactMessagesArgs): Promise<ListContactMessagesResult> {
    const where = args?.unreadOnly ? { read: false } : {};
    const page = args?.page ?? 1;
    const pageSize = args?.pageSize;

    const [rows, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...(pageSize ? { skip: (page - 1) * pageSize, take: pageSize } : {}),
      }),
      prisma.contactMessage.count({ where }),
    ]);

    return { records: rows.map(toRecord), total };
  }

  async setRead(id: string, read: boolean): Promise<ContactMessageRecord> {
    const row = await prisma.contactMessage.update({ where: { id }, data: { read } });
    return toRecord(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.contactMessage.delete({ where: { id } });
  }

  async countUnread(): Promise<number> {
    return prisma.contactMessage.count({ where: { read: false } });
  }

  async findById(id: string): Promise<ContactMessageRecord | null> {
    const row = await prisma.contactMessage.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  }
}
