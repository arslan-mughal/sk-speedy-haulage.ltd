"use client";

import { useState } from "react";
import { ChevronDown, Mail, Phone, Trash2, MailOpen } from "lucide-react";
import type { ContactMessageRecord } from "@/domain/entities/contact-message";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/presentation/components/ui/badge";
import { Button } from "@/presentation/components/ui/button";
import { ReplyBox } from "@/presentation/components/admin/reply-box";
import { cn } from "@/lib/utils";

export function MessagesTable({
  records,
  emptyMessage = "No messages here.",
}: {
  records: ContactMessageRecord[];
  emptyMessage?: string;
}) {
  const [readOverrides, setReadOverrides] = useState<Record<string, boolean>>({});
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const visible = records
    .filter((m) => !deletedIds.has(m.id))
    .map((m) => ({ ...m, read: readOverrides[m.id] ?? m.read }));

  async function toggleRead(id: string, read: boolean) {
    setReadOverrides((prev) => ({ ...prev, [id]: read }));
    setPendingId(id);
    try {
      await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, read }),
      });
    } finally {
      setPendingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletedIds((prev) => new Set(prev).add(id));
    if (expandedId === id) setExpandedId(null);
    await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
  }

  async function sendReply(id: string, message: string) {
    const res = await fetch(`/api/admin/messages/${id}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error("Failed to send reply");
    setReadOverrides((prev) => ({ ...prev, [id]: true }));
  }

  if (visible.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {visible.map((message) => {
        const isExpanded = expandedId === message.id;
        return (
          <div key={message.id} className="rounded-2xl border border-ink/10 bg-white">
            <button
              type="button"
              onClick={() => setExpandedId(isExpanded ? null : message.id)}
              className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-slate transition-transform",
                    isExpanded && "rotate-180"
                  )}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {message.name}{" "}
                    <span className="font-normal text-slate">{message.email}</span>
                  </p>
                  <p className="truncate text-xs text-slate">
                    {message.message.slice(0, 80)}
                    {message.message.length > 80 ? "…" : ""}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden text-xs text-slate sm:inline">
                  {formatDateTime(message.createdAt)}
                </span>
                {!message.read && <Badge tone="amber">New</Badge>}
              </div>
            </button>

            {isExpanded && (
              <div className="border-t border-ink/10 px-4 py-5 sm:px-5">
                <p className="whitespace-pre-wrap text-sm text-ink/80">{message.message}</p>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-ink/10 pt-4 text-sm">
                  <a
                    href={`mailto:${message.email}`}
                    className="flex items-center gap-1.5 text-route hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0" /> {message.email}
                  </a>
                  {message.phone && (
                    <a
                      href={`tel:${message.phone}`}
                      className="flex items-center gap-1.5 text-route hover:underline"
                    >
                      <Phone className="h-4 w-4 shrink-0" /> {message.phone}
                    </a>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-4 border-t border-ink/10 pt-4">
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={pendingId === message.id}
                      onClick={() => toggleRead(message.id, !message.read)}
                    >
                      <MailOpen className="h-4 w-4 shrink-0" />
                      Mark as {message.read ? "unread" : "read"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(message.id)}
                      className="text-danger hover:bg-danger-light"
                    >
                      <Trash2 className="h-4 w-4 shrink-0" />
                      Delete
                    </Button>
                  </div>

                  <ReplyBox
                    onSend={(text) => sendReply(message.id, text)}
                    placeholder={`Reply to ${message.name} — sent to ${message.email}`}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
