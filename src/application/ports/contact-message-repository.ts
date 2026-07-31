import type { ContactMessageRecord } from "@/domain/entities/contact-message";

export interface SaveContactMessageArgs {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface ListContactMessagesArgs {
  unreadOnly?: boolean;
}

export interface ContactMessageRepository {
  save(args: SaveContactMessageArgs): Promise<ContactMessageRecord>;
  list(args?: ListContactMessagesArgs): Promise<ContactMessageRecord[]>;
  setRead(id: string, read: boolean): Promise<ContactMessageRecord>;
  delete(id: string): Promise<void>;
  countUnread(): Promise<number>;
}
