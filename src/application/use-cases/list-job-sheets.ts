import type {
  JobSheetRepository,
  ListJobSheetsArgs,
  ListJobSheetsResult,
} from "@/application/ports/job-sheet-repository";

export async function listJobSheets(
  repository: JobSheetRepository,
  args: ListJobSheetsArgs
): Promise<ListJobSheetsResult> {
  return repository.list(args);
}
