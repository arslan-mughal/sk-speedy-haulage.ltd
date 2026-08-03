import type { ContactMessageRecord } from "@/domain/entities/contact-message";

export interface SaveContactMessageArgs {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface ListContactMessagesArgs {
  unreadOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export interface ListContactMessagesResult {
  records: ContactMessageRecord[];
  total: number;
}

export interface ContactMessageRepository {
  save(args: SaveContactMessageArgs): Promise<ContactMessageRecord>;
  list(args?: ListContactMessagesArgs): Promise<ListContactMessagesResult>;
  setRead(id: string, read: boolean): Promise<ContactMessageRecord>;
  delete(id: string): Promise<void>;
  countUnread(): Promise<number>;
  /** Looks up a message by id — used by the admin reply flow. */
  findById(id: string): Promise<ContactMessageRecord | null>;
}
