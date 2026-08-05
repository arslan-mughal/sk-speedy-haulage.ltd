/**
 * Admin-managed crew/van size options shown as a choice in the quote
 * wizard (e.g. "1 Man + Van", "Self Loading / Van Only"). Full CRUD lives
 * behind /admin/crew-options — see src/application/ports/crew-option-repository.ts.
 */

export interface CrewOptionRecord {
  id: string;
  value: string;
  label: string;
  description?: string;
  sortOrder: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CrewOptionInput {
  label: string;
  description?: string;
  enabled: boolean;
}
