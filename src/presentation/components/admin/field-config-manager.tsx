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
import { GripVertical, Check, Loader2, Lock } from "lucide-react";
import type { FieldConfigRecord, QuoteStep, FieldCatalogEntry } from "@/domain/entities/field-config";
import { fieldSupportsRequiredToggle } from "@/domain/entities/field-config";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

const TYPE_BADGE: Record<string, string> = {
  text: "Text",
  email: "Email",
  tel: "Phone",
  date: "Date",
  number: "Number",
  select: "Dropdown",
  toggle: "Yes/No",
  textarea: "Long text",
};

interface DraftState {
  label: string;
  required: boolean;
  enabled: boolean;
}

function toDraft(field: FieldConfigRecord): DraftState {
  return { label: field.label, required: field.required, enabled: field.enabled };
}

function isDirty(a: DraftState, b: DraftState) {
  return a.label !== b.label || a.required !== b.required || a.enabled !== b.enabled;
}

function FieldRow({
  field,
  catalogEntry,
  onSave,
}: {
  field: FieldConfigRecord;
  catalogEntry: FieldCatalogEntry;
  onSave: (fieldKey: string, draft: DraftState) => Promise<boolean>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.fieldKey,
  });
  const [draft, setDraft] = useState<DraftState>(toDraft(field));
  const [saved, setSaved] = useState<DraftState>(toDraft(field));
  const [saving, setSaving] = useState(false);

  const style = { transform: CSS.Transform.toString(transform), transition };
  const dirty = isDirty(draft, saved);
  const locked = Boolean(catalogEntry.locked);
  const showRequired = fieldSupportsRequiredToggle(catalogEntry);

  async function handleSave() {
    setSaving(true);
    try {
      const ok = await onSave(field.fieldKey, draft);
      if (ok) setSaved(draft);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-3",
        isDragging && "opacity-60 shadow-lg",
        !draft.enabled && "opacity-60"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="cursor-grab touch-none text-slate/50 hover:text-slate active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4 shrink-0" />
      </button>

      <span className="w-20 shrink-0 rounded-full bg-ink/5 px-2 py-1 text-center text-[10px] font-semibold uppercase tracking-wide text-slate">
        {TYPE_BADGE[catalogEntry.type]}
      </span>

      <input
        value={draft.label}
        onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
        className="flex-1 rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink outline-none focus:border-route"
      />

      {showRequired && (
        <label className="flex shrink-0 items-center gap-1.5 text-xs text-slate">
          <input
            type="checkbox"
            checked={draft.required}
            onChange={(e) => setDraft((d) => ({ ...d, required: e.target.checked }))}
          />
          Required
        </label>
      )}

      {locked ? (
        <span className="flex shrink-0 items-center gap-1 text-xs text-slate" title="Structural field — always shown and required">
          <Lock className="h-3.5 w-3.5" /> Locked
        </span>
      ) : (
        <label className="flex shrink-0 items-center gap-1.5 text-xs text-slate">
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
          />
          Visible
        </label>
      )}

      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={handleSave}
        disabled={!dirty || saving || draft.label.trim().length < 1}
        className="h-9 w-9 shrink-0 !px-0"
        aria-label="Save"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className={cn("h-4 w-4", dirty && "text-route")} />}
      </Button>
    </div>
  );
}

export function FieldConfigManager({
  step,
  initialFields,
  catalogByKey,
}: {
  step: QuoteStep;
  initialFields: FieldConfigRecord[];
  catalogByKey: Record<string, FieldCatalogEntry>;
}) {
  const [fields, setFields] = useState(initialFields);
  const [reordering, setReordering] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = fields.findIndex((f) => f.fieldKey === active.id);
    const newIndex = fields.findIndex((f) => f.fieldKey === over.id);
    const reordered = arrayMove(fields, oldIndex, newIndex);
    setFields(reordered);

    setReordering(true);
    try {
      await fetch("/api/admin/quote-fields/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step, orderedFieldKeys: reordered.map((f) => f.fieldKey) }),
      });
    } finally {
      setReordering(false);
    }
  }

  async function handleSave(fieldKey: string, draft: DraftState): Promise<boolean> {
    const res = await fetch(`/api/admin/quote-fields/${fieldKey}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) return false;
    const updated = (await res.json()) as FieldConfigRecord;
    setFields((prev) => prev.map((f) => (f.fieldKey === fieldKey ? updated : f)));
    return true;
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate">
        Drag to reorder. Uncheck &ldquo;Visible&rdquo; to remove a field from the quote form
        entirely — hidden fields are skipped in validation too, so nothing gets stuck requiring
        an answer no one can give.
        {reordering && <span className="ml-2 text-xs text-route">Saving order…</span>}
      </p>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={fields.map((f) => f.fieldKey)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {fields.map((field) => {
              const catalogEntry = catalogByKey[field.fieldKey];
              if (!catalogEntry) return null;
              return (
                <FieldRow key={field.fieldKey} field={field} catalogEntry={catalogEntry} onSave={handleSave} />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
