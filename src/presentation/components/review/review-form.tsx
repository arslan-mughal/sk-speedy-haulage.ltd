"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { REVIEW_CATEGORIES, type ReviewCategoryKey } from "@/domain/entities/review";
import { StarRatingInput } from "@/presentation/components/review/star-rating-input";
import { TextField, TextAreaField, CheckboxItem } from "@/presentation/components/ui/form-fields";
import { Button } from "@/presentation/components/ui/button";
import { HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";

type Ratings = Partial<Record<ReviewCategoryKey, number>>;

export function ReviewForm({ token, jobNumber }: { token: string; jobNumber: string }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Ratings>({});
  const [displayName, setDisplayName] = useState("");
  const [comment, setComment] = useState("");
  const [wouldRecommend, setWouldRecommend] = useState(true);
  const [consentToDisplay, setConsentToDisplay] = useState(true);
  const [honeypotValue, setHoneypotValue] = useState("");
  const [formRenderedAt] = useState(() => Date.now());

  const requiredCategories = REVIEW_CATEGORIES.filter((c) => c.required);
  const canSubmit = requiredCategories.every((c) => (ratings[c.key] ?? 0) > 0) && displayName.trim().length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setStatus("submitting");
    setErrorMessage(null);

    const res = await fetch(`/api/reviews/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: displayName.trim(),
        overallRating: ratings.overallRating,
        crewRating: ratings.crewRating,
        punctualityRating: ratings.punctualityRating,
        careRating: ratings.careRating,
        valueRating: ratings.valueRating,
        comment: comment.trim() || undefined,
        wouldRecommend,
        consentToDisplay,
        [HONEYPOT_FIELD_NAME]: honeypotValue,
        [FORM_TIMESTAMP_FIELD_NAME]: formRenderedAt,
      }),
    });

    if (res.ok) {
      setStatus("sent");
      return;
    }

    const body = await res.json().catch(() => ({}));
    setErrorMessage(body.error ?? "Something went wrong submitting your review.");
    setStatus("error");
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-success/30 bg-success-light p-10 text-center">
        <CheckCircle2 className="h-8 w-8 text-success" />
        <h2 className="font-display text-lg font-bold text-ink">Thank you!</h2>
        <p className="max-w-sm text-sm text-ink/70">
          Your review has been submitted. We really appreciate you taking the time.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Honeypot — invisible to real visitors, most bots fill every field blindly. */}
      <div className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="companyWebsite">Leave this field blank</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypotValue}
          onChange={(e) => setHoneypotValue(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-6">
        {REVIEW_CATEGORIES.map((category) => (
          <div key={category.key} className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-ink">
              {category.label}
              {!category.required && <span className="ml-1 text-xs font-normal text-slate">(optional)</span>}
            </span>
            <StarRatingInput
              value={ratings[category.key] ?? 0}
              onChange={(v) => setRatings((r) => ({ ...r, [category.key]: v }))}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-6">
        <TextField
          label="Your name (as you'd like it shown)"
          placeholder="e.g. Sarah M."
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={60}
        />
        <TextAreaField
          label="Tell us about your move (optional)"
          placeholder="What went well? Anything we could improve?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={2000}
        />
        <CheckboxItem
          label="I'd recommend this company to family or friends"
          checked={wouldRecommend}
          onChange={(e) => setWouldRecommend(e.target.checked)}
        />
        <CheckboxItem
          label="You can display my name and review on the website"
          checked={consentToDisplay}
          onChange={(e) => setConsentToDisplay(e.target.checked)}
        />
      </div>

      {errorMessage && <p className="text-sm font-medium text-danger">{errorMessage}</p>}

      <Button type="submit" size="lg" disabled={!canSubmit || status === "submitting"}>
        {status === "submitting" && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
        Submit review
      </Button>
      <p className="text-center text-xs text-slate">Regarding job {jobNumber}</p>
    </form>
  );
}
