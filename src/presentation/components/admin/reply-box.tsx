"use client";

import { useState } from "react";
import { Reply, Send, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";

interface ReplyBoxProps {
  /** Sends the reply (email) and resolves once it's been delivered. Throw to signal failure. */
  onSend: (message: string) => Promise<void>;
  placeholder?: string;
  triggerLabel?: string;
}

/**
 * A collapsible "Reply" control used on both the Leads and Messages admin
 * tables. Expands into a textarea + send button, and shows inline
 * sending/sent/error state without a modal.
 */
export function ReplyBox({ onSend, placeholder, triggerLabel = "Reply" }: ReplyBoxProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSend() {
    const trimmed = value.trim();
    if (!trimmed) return;

    setStatus("sending");
    try {
      await onSend(trimmed);
      setStatus("sent");
      setValue("");
      window.setTimeout(() => {
        setOpen(false);
        setStatus("idle");
      }, 1200);
    } catch {
      setStatus("error");
    }
  }

  if (!open) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Reply className="h-4 w-4 shrink-0" /> {triggerLabel}
      </Button>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 rounded-lg border border-ink/15 bg-cargo-dim/50 p-3">
      <textarea
        autoFocus
        rows={4}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder ?? "Type your reply — this is sent to the customer by email."}
        className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink placeholder:text-slate focus:border-route focus:outline-none focus:ring-2 focus:ring-route/20"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="sm"
          disabled={status === "sending" || !value.trim()}
          onClick={handleSend}
        >
          {status === "sending" ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <Send className="h-4 w-4 shrink-0" />
          )}
          Send reply
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setOpen(false);
            setValue("");
            setStatus("idle");
          }}
        >
          Cancel
        </Button>
        {status === "sent" && (
          <span className="flex items-center gap-1.5 text-xs font-medium text-success">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Sent
          </span>
        )}
        {status === "error" && (
          <span className="text-xs font-medium text-danger">Failed to send — try again.</span>
        )}
      </div>
    </div>
  );
}
