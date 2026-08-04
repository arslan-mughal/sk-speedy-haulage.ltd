"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import {
  TextField,
  TextAreaField,
} from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";
import { HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";

const contactSchema = z.object({
  name: z.string().min(2, "Enter your name").max(120),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().max(20).optional(),
  message: z.string().min(10, "Tell us a little more about your move").max(2000),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [honeypotValue, setHoneypotValue] = useState("");
  // Captured once, at first render, so the server can tell how long the
  // visitor actually spent on the form — see lib/spam-protection.ts.
  const [formRenderedAt] = useState(() => Date.now());

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  async function onSubmit(values: ContactValues) {
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          [HONEYPOT_FIELD_NAME]: honeypotValue,
          [FORM_TIMESTAMP_FIELD_NAME]: formRenderedAt,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-success/30 bg-success-light p-10 text-center">
        <CheckCircle2 className="h-8 w-8 text-success" />
        <h3 className="font-display text-lg font-bold text-ink">Message sent</h3>
        <p className="max-w-sm text-sm text-ink/70">
          Thanks — we&apos;ll come back to you within one working day.
        </p>
        <Button variant="outline" onClick={() => setStatus("idle")}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {/* Honeypot — invisible to real visitors, most bots fill every field blindly. */}
      <div className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="companyWebsite">Leave this field blank</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          type="text"
          value={honeypotValue}
          onChange={(e) => setHoneypotValue(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField label="Full name" placeholder="Jane Smith" {...register("name")} error={errors.name?.message} />
        <TextField
          label="Phone (optional)"
          type="tel"
          placeholder="07123 456789"
          {...register("phone")}
          error={errors.phone?.message}
        />
      </div>
      <TextField
        label="Email"
        type="email"
        placeholder="jane@email.com"
        {...register("email")}
        error={errors.email?.message}
      />
      <TextAreaField
        label="How can we help?"
        placeholder="Tell us about your move — dates, addresses, anything unusual."
        {...register("message")}
        error={errors.message?.message}
      />

      {status === "error" && (
        <p className="text-sm font-medium text-danger">
          Something went wrong sending your message — please try again or call us directly.
        </p>
      )}

      <Button type="submit" size="lg" disabled={status === "submitting"} className="self-start">
        {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" />}
        Send message
      </Button>
    </form>
  );
}
