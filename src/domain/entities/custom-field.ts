/**
 * Admin-created fields — unlike FieldConfig (which only edits the fixed
 * code catalog, see src/domain/entities/field-config.ts), a CustomField is
 * invented entirely by the admin: any label, any of the types below, on
 * any of the 5 quote wizard steps. Submitted values are stored as a single
 * JSON blob on the quote request (QuoteRequest.customFieldValues), keyed
 * by `key`, since the set of custom fields — and therefore the shape of
 * that data — can change at any time without a migration.
 *
 * `key` is a stable slug generated from the label at creation time (see
 * PrismaCustomFieldRepository) and never changes afterwards, so renaming a
 * field later doesn't orphan historical answers already stored under it.
 */

import type { QuoteStep } from "@/domain/entities/field-config";

export const CUSTOM_FIELD_TYPES = ["text", "textarea", "number", "toggle", "select"] as const;
export type CustomFieldType = (typeof CUSTOM_FIELD_TYPES)[number];

export interface CustomFieldRecord {
  id: string;
  step: QuoteStep;
  key: string;
  label: string;
  type: CustomFieldType;
  /** Choices for a "select" field only — ignored (and not required) for every other type. */
  options?: string[];
  required: boolean;
  enabled: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomFieldInput {
  label: string;
  type: CustomFieldType;
  options?: string[];
  required: boolean;
  enabled: boolean;
}

/** A submitted custom field answer is a string, a number, or a toggle's boolean. */
export type CustomFieldValue = string | number | boolean;
export type CustomFieldValues = Record<string, CustomFieldValue>;
