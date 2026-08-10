"use client";

import { useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import type { JobSheetRecord, JobPhotoCategory } from "@/domain/entities/job-sheet";
import { JOB_PHOTO_CATEGORIES } from "@/domain/entities/job-sheet";
import { formatDateTime } from "@/lib/format";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function JobSheetPhotosPanel({
  job,
  onChange,
}: {
  job: JobSheetRecord;
  onChange: (job: JobSheetRecord) => void;
}) {
  const [category, setCategory] = useState<JobPhotoCategory>("BEFORE");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch(`/api/admin/job-sheets/${job.id}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, dataUrl }),
      });
      if (res.ok) onChange(await res.json());
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function deletePhoto(photoId: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/job-sheets/${job.id}/photos?photoId=${photoId}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) onChange(await res.json());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-base font-bold text-ink">Photos</h3>
        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as JobPhotoCategory)}
            className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink"
          >
            {JOB_PHOTO_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
            ))}
          </select>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-cargo hover:bg-ink-dark">
            <Camera className="h-4 w-4 shrink-0" /> Upload
            <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} disabled={busy} className="hidden" />
          </label>
        </div>
      </div>

      {job.photos.length === 0 ? (
        <p className="text-sm text-slate">No photos yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {job.photos.map((p) => (
            <div key={p.id} className="group relative overflow-hidden rounded-lg border border-ink/10">
              {/* base64 data URLs — a plain img avoids next/image's remote-loader requirements */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.dataUrl} alt={p.caption ?? p.category} className="h-28 w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-ink/70 px-2 py-1 text-[10px] text-cargo">
                {p.category} · {formatDateTime(p.createdAt)}
              </div>
              <button
                type="button"
                onClick={() => deletePhoto(p.id)}
                aria-label="Delete photo"
                className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-3.5 w-3.5 shrink-0 text-cargo" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
