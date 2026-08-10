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
import type { CustomFieldRecord, CustomFieldType } from "@/domain/entities/custom-field";
import type { QuoteStep } from "@/domain/entities/field-config";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<CustomFieldType, string> = {
  text: "Text",
  textarea: "Long text",
  number: "Number",
  toggle: "Yes/No",
  select: "Dropdown",
};

const TYPE_OPTIONS: { value: CustomFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Long text" },
  { value: "number", label: "Number" },
  { value: "toggle", label: "Yes / No" },
  { value: "select", label: "Dropdown" },
];

interface EditableFields {
  label: string;
  type: CustomFieldType;
  options: string; // newline-separated choices, only used when type === "select"
  required: boolean;
  enabled: boolean;
}

function toEditable(field: CustomFieldRecord): EditableFields {
  return {
    label: field.label,
    type: field.type,
    options: (field.options ?? []).join("\n"),
    required: field.required,
    enabled: field.enabled,
  };
}

function parseOptions(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function EditableForm({
  draft,
  setDraft,
  error,
}: {
  draft: EditableFields;
  setDraft: (updater: (d: EditableFields) => EditableFields) => void;
  error: string | null;
}) {
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <input
          autoFocus
          value={draft.label}
          onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
          placeholder="Question shown to customers, e.g. Access code for the building"
          className="min-w-[220px] flex-1 rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink outline-none focus:border-route"
        />
        <select
          value={draft.type}
          onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as CustomFieldType }))}
          className="rounded-lg border border-ink/15 bg-white px-2 py-1.5 text-xs font-medium text-ink outline-none focus:border-route"
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {draft.type === "select" && (
        <textarea
          value={draft.options}
          onChange={(e) => setDraft((d) => ({ ...d, options: e.target.value }))}
          placeholder={"One choice per line, e.g.\nMorning\nAfternoon\nEvening"}
          rows={3}
          className="rounded-lg border border-ink/15 px-3 py-1.5 text-xs text-ink outline-none focus:border-route"
        />
      )}

      {error && <p className="text-xs font-medium text-danger">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-xs text-slate">
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
          />
          Visible on the quote form
        </label>
        <label className="flex items-center gap-1.5 text-xs text-slate">
          <input
            type="checkbox"
            checked={draft.required}
            onChange={(e) => setDraft((d) => ({ ...d, required: e.target.checked }))}
          />
          Required
        </label>
      </div>
    </div>
  );
}

function SortableRow({
  field,
  onSave,
  onDelete,
  savingId,
}: {
  field: CustomFieldRecord;
  onSave: (id: string, fields: EditableFields) => Promise<string | null>;
  onDelete: (id: string) => void;
  savingId: string | null;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<EditableFields>(toEditable(field));
  const [rowError, setRowError] = useState<string | null>(null);

  const style = { transform: CSS.Transform.toString(transform), transition };
  const isSaving = savingId === field.id;

  async function handleSave() {
    const error = await onSave(field.id, draft);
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
        !field.enabled && !editing && "opacity-60"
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
        <EditableForm draft={draft} setDraft={setDraft} error={rowError} />
      ) : (
        <div className="flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
            {field.label}
            <span className="rounded-full bg-route-light/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-route">
              {TYPE_LABEL[field.type]}
            </span>
            {field.required && (
              <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate">
                Required
              </span>
            )}
            {!field.enabled && (
              <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate">
                Hidden
              </span>
            )}
          </p>
          {field.type === "select" && field.options && field.options.length > 0 && (
            <p className="mt-0.5 text-xs text-slate">Choices: {field.options.join(", ")}</p>
          )}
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
                setDraft(toEditable(field));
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
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onDelete(field.id)}
              aria-label="Delete"
              className="h-9 w-9 !px-0 text-danger hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function CustomFieldsManager({
  step,
  initialFields,
}: {
  step: QuoteStep;
  initialFields: CustomFieldRecord[];
}) {
  const [fields, setFields] = useState(initialFields);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [newFields, setNewFields] = useState<EditableFields>({
    label: "",
    type: "text",
    options: "",
    required: false,
    enabled: true,
  });

  const apiBase = `/api/admin/custom-fields/${step}`;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = fields.findIndex((f) => f.id === active.id);
    const newIndex = fields.findIndex((f) => f.id === over.id);
    const reordered = arrayMove(fields, oldIndex, newIndex);
    setFields(reordered);

    setReordering(true);
    try {
      await fetch(`${apiBase}/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((f) => f.id) }),
      });
    } finally {
      setReordering(false);
    }
  }

  function toPayload(fields: EditableFields) {
    return {
      label: fields.label.trim(),
      type: fields.type,
      options: fields.type === "select" ? parseOptions(fields.options) : undefined,
      required: fields.required,
      enabled: fields.enabled,
    };
  }

  async function handleSave(id: string, draft: EditableFields): Promise<string | null> {
    setSavingId(id);
    try {
      const res = await fetch(`${apiBase}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(draft)),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        return body?.error ?? "Couldn't save that field.";
      }
      const updated = (await res.json()) as CustomFieldRecord;
      setFields((prev) => prev.map((f) => (f.id === id ? updated : f)));
      return null;
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this field? Answers already submitted on past quotes are kept, but this removes it from the form.")) {
      return;
    }
    setFields((prev) => prev.filter((f) => f.id !== id));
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
        body: JSON.stringify(toPayload(newFields)),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setAddError(body?.error ?? "Couldn't add that field.");
        return;
      }
      const created = (await res.json()) as CustomFieldRecord;
      setFields((prev) => [...prev, created]);
      setNewFields({ label: "", type: "text", options: "", required: false, enabled: true });
      setAdding(false);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate">
        Custom fields you&apos;ve added yourself — any type, shown alongside the fields above.
        Drag to reorder.
        {reordering && <span className="ml-2 text-xs text-route">Saving order…</span>}
      </p>

      {fields.length === 0 && !adding && (
        <p className="rounded-xl border border-dashed border-ink/15 bg-cargo-dim/40 p-6 text-center text-sm text-slate">
          No custom fields on this step yet.
        </p>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {fields.map((field) => (
              <SortableRow key={field.id} field={field} onSave={handleSave} onDelete={handleDelete} savingId={savingId} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {adding ? (
        <div className="flex flex-col gap-2 rounded-xl border border-route/30 bg-route-light/20 p-3">
          <EditableForm draft={newFields} setDraft={setNewFields} error={addError} />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setAdding(false);
                setAddError(null);
                setNewFields({ label: "", type: "text", options: "", required: false, enabled: true });
              }}
            >
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleAdd} disabled={savingId === "new" || newFields.label.trim().length < 1}>
              {savingId === "new" && <Loader2 className="h-4 w-4 animate-spin" />}
              Add field
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="ghost" onClick={() => setAdding(true)} className="self-start">
          <Plus className="h-4 w-4" /> Add field
        </Button>
      )}
    </div>
  );
}
