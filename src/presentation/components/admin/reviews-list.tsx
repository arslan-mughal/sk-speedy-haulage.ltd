"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X, ThumbsUp, ThumbsDown } from "lucide-react";
import type { ReviewRecord } from "@/domain/entities/review";
import { REVIEW_CATEGORIES } from "@/domain/entities/review";
import { formatDate } from "@/lib/format";
import { StarRatingDisplay } from "@/presentation/components/review/star-rating-display";
import { Badge } from "@/presentation/components/ui/badge";
import { Button } from "@/presentation/components/ui/button";

export function ReviewsList({ records }: { records: ReviewRecord[] }) {
  const [reviews, setReviews] = useState(records);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function moderate(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusyId(null);
    if (res.ok) {
      const updated = await res.json();
      setReviews((prev) => prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)));
    }
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-12 text-center text-sm text-slate">
        No reviews here yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {reviews.map((review) => (
        <div key={review.id} className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">{review.displayName}</p>
              <p className="text-xs text-slate">
                {formatDate(review.createdAt)}
                {review.jobNumber && ` · ${review.jobNumber}`}
                {review.customerEmail && ` · ${review.customerEmail}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {review.wouldRecommend ? (
                <Badge tone="success" className="gap-1"><ThumbsUp className="h-3 w-3 shrink-0" /> Would recommend</Badge>
              ) : (
                <Badge tone="danger" className="gap-1"><ThumbsDown className="h-3 w-3 shrink-0" /> Wouldn&apos;t recommend</Badge>
              )}
              {!review.consentToDisplay && <Badge tone="neutral">Not for public display</Badge>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {REVIEW_CATEGORIES.map((c) => {
              const value = review[c.key];
              if (typeof value !== "number") return null;
              return (
                <div key={c.key} className="flex items-center justify-between text-xs text-slate">
                  <span>{c.label}</span>
                  <StarRatingDisplay rating={value} />
                </div>
              );
            })}
          </div>

          {review.comment && <p className="rounded-lg bg-cargo-dim/50 p-3 text-sm text-ink/80">{review.comment}</p>}

          <div className="flex items-center justify-between gap-2 border-t border-ink/10 pt-3">
            {review.jobSheetId && (
              <Link href={`/admin/job-sheets/${review.jobSheetId}`} className="text-xs font-medium text-route hover:underline">
                View job
              </Link>
            )}
            <div className="ml-auto flex items-center gap-2">
              {review.status === "PENDING" && (
                <>
                  <Button type="button" size="sm" variant="outline" disabled={busyId === review.id} onClick={() => moderate(review.id, "REJECTED")}>
                    <X className="h-4 w-4 shrink-0" /> Reject
                  </Button>
                  <Button type="button" size="sm" disabled={busyId === review.id} onClick={() => moderate(review.id, "APPROVED")}>
                    <Check className="h-4 w-4 shrink-0" /> Approve
                  </Button>
                </>
              )}
              {review.status === "APPROVED" && (
                <Button type="button" size="sm" variant="outline" disabled={busyId === review.id} onClick={() => moderate(review.id, "REJECTED")}>
                  <X className="h-4 w-4 shrink-0" /> Reject
                </Button>
              )}
              {review.status === "REJECTED" && (
                <Button type="button" size="sm" variant="outline" disabled={busyId === review.id} onClick={() => moderate(review.id, "APPROVED")}>
                  <Check className="h-4 w-4 shrink-0" /> Approve
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
