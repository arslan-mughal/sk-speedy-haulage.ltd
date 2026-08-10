"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, Plus, Loader2, Check, X, Pencil } from "lucide-react";
import type { QuoteOptionRecord, QuoteOptionGroup } from "@/domain/entities/quote-option";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

interface EditableFields {
  label: string;
  description: string;
  enabled: boolean;
}

function toEditable(option: QuoteOptionRecord): EditableFields {
  return { label: option.label, description: option.description ?? "", enabled: option.enabled };
}

function SortableRow({
  option,
  locked,
  onSave,
  onDelete,
  savingId,
}: {
  option: QuoteOptionRecord;
  locked: boolean;
  onSave: (id: string, fields: EditableFields) => Promise<string | null>;
  onDelete: (id: string) => void;
  savingId: string | null;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: option.id,
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<EditableFields>(toEditable(option));
  const [rowError, setRowError] = useState<string | null>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isSaving = savingId === option.id;

  async function handleSave() {
    const error = await onSave(option.id, draft);
    if (error) {
      setRowError(error);
      return;
    }
    setRowError(null);
    setEditing(false);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-start gap-3 rounded-xl border border-ink/10 bg-white p-3",
        isDragging && "opacity-60 shadow-lg",
        !option.enabled && !editing && "opacity-60"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="mt-1 cursor-grab touch-none text-slate/50 hover:text-slate active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4 shrink-0" />
      </button>

      {editing ? (
        <div className="flex flex-1 flex-col gap-2">
          <input
            value={draft.label}
            onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
            placeholder="Label shown to customers"
            className="rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink outline-none focus:border-route"
          />
          <input
            value={draft.description}
            onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
            placeholder="Short description (optional)"
            className="rounded-lg border border-ink/15 px-3 py-1.5 text-xs text-slate outline-none focus:border-route"
          />
          <label className="flex items-center gap-2 text-xs text-slate">
            <input
              type="checkbox"
              checked={draft.enabled}
              onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
            />
            Visible on the quote form
          </label>
          {rowError && <p className="text-xs font-medium text-danger">{rowError}</p>}
        </div>
      ) : (
        <div className="flex-1">
          <p className="text-sm font-medium text-ink">
            {option.label}
            {!option.enabled && (
              <span className="ml-2 rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate">
                Hidden
              </span>
            )}
          </p>
          {option.description && <p className="text-xs text-slate">{option.description}</p>}
        </div>
      )}

      <div className="flex items-center gap-1">
        {editing ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleSave}
              disabled={isSaving || draft.label.trim().length < 1}
              aria-label="Save"
              className="h-9 w-9 !px-0"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setDraft(toEditable(option));
                setRowError(null);
                setEditing(false);
              }}
              aria-label="Cancel"
              className="h-9 w-9 !px-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setEditing(true)}
              aria-label="Edit"
              className="h-9 w-9 !px-0"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            {!locked && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onDelete(option.id)}
                aria-label="Delete"
                className="h-9 w-9 !px-0 text-danger hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function QuoteOptionsManager({
  group,
  initialOptions,
  locked = false,
  emptyHint,
  addPlaceholder = "Label shown to customers",
}: {
  group: QuoteOptionGroup;
  initialOptions: QuoteOptionRecord[];
  /** True for groups (e.g. property-type) where values are structural — admins can relabel/hide but not add or remove. */
  locked?: boolean;
  emptyHint?: string;
  addPlaceholder?: string;
}) {
  const [options, setOptions] = useState(initialOptions);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [newFields, setNewFields] = useState<EditableFields>({
    label: "",
    description: "",
    enabled: true,
  });

  const apiBase = `/api/admin/quote-options/${group}`;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = options.findIndex((o) => o.id === active.id);
    const newIndex = options.findIndex((o) => o.id === over.id);
    const reordered = arrayMove(options, oldIndex, newIndex);
    setOptions(reordered);

    setReordering(true);
    try {
      await fetch(`${apiBase}/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((o) => o.id) }),
      });
    } finally {
      setReordering(false);
    }
  }

  async function handleSave(id: string, fields: EditableFields): Promise<string | null> {
    setSavingId(id);
    try {
      const res = await fetch(`${apiBase}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: fields.label.trim(),
          description: fields.description.trim() || undefined,
          enabled: fields.enabled,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        return body?.error ?? "Couldn't save that change.";
      }
      const updated = (await res.json()) as QuoteOptionRecord;
      setOptions((prev) => prev.map((o) => (o.id === id ? updated : o)));
      return null;
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this option? It stays on any quotes already submitted.")) return;
    setOptions((prev) => prev.filter((o) => o.id !== id));
    await fetch(`${apiBase}/${id}`, { method: "DELETE" });
  }

  async function handleAdd() {
    if (newFields.label.trim().length < 1) return;
    setSavingId("new");
    setAddError(null);
    try {
      const res = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: newFields.label.trim(),
          description: newFields.description.trim() || undefined,
          enabled: newFields.enabled,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setAddError(body?.error ?? "Couldn't add that option.");
        return;
      }
      const created = (await res.json()) as QuoteOptionRecord;
      setOptions((prev) => [...prev, created]);
      setNewFields({ label: "", description: "", enabled: true });
      setAdding(false);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-slate">
        Drag to reorder — this is the order customers see on the quote form. Toggle
        &ldquo;Visible&rdquo; off to hide an option without deleting it.
        {locked && " Options here can be relabelled or hidden, but not added or removed."}
        {reordering && <span className="ml-2 text-xs text-route">Saving order…</span>}
      </p>

      {options.length === 0 && !adding && (
        <p className="rounded-xl border border-dashed border-ink/15 bg-cargo-dim/40 p-6 text-center text-sm text-slate">
          {emptyHint ?? "No options yet — add one below."}
        </p>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={options.map((o) => o.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {options.map((option) => (
              <SortableRow
                key={option.id}
                option={option}
                locked={locked}
                onSave={handleSave}
                onDelete={handleDelete}
                savingId={savingId}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {!locked &&
        (adding ? (
          <div className="flex flex-col gap-2 rounded-xl border border-route/30 bg-route-light/20 p-3">
            <input
              autoFocus
              value={newFields.label}
              onChange={(e) => setNewFields((f) => ({ ...f, label: e.target.value }))}
              placeholder={addPlaceholder}
              className="rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink outline-none focus:border-route"
            />
            <input
              value={newFields.description}
              onChange={(e) => setNewFields((f) => ({ ...f, description: e.target.value }))}
              placeholder="Short description shown to customers (optional)"
              className="rounded-lg border border-ink/15 px-3 py-1.5 text-xs text-slate outline-none focus:border-route"
            />
            {addError && <p className="text-xs font-medium text-danger">{addError}</p>}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate">
                <input
                  type="checkbox"
                  checked={newFields.enabled}
                  onChange={(e) => setNewFields((f) => ({ ...f, enabled: e.target.checked }))}
                />
                Visible on the quote form
              </label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setAdding(false);
                    setAddError(null);
                    setNewFields({ label: "", description: "", enabled: true });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAdd}
                  disabled={savingId === "new" || newFields.label.trim().length < 1}
                >
                  {savingId === "new" && <Loader2 className="h-4 w-4 animate-spin" />}
                  Add option
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Button type="button" variant="ghost" onClick={() => setAdding(true)} className="self-start">
            <Plus className="h-4 w-4" /> Add option
          </Button>
        ))}
    </div>
  );
}
