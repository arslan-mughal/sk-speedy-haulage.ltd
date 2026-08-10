import type { FieldConfigRecord } from "@/domain/entities/field-config";

/**
 * Label to actually show for a field — appends "(optional)" when the admin
 * has marked it not required, so customers aren't left guessing. Used by
 * every step component alongside the field's already-admin-set text.
 */
export function displayLabel(field: FieldConfigRecord): string {
  return field.required ? field.label : `${field.label} (optional)`;
}
