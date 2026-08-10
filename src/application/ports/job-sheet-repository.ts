import type {
  JobSheetInput,
  JobSheetRecord,
  JobStatus,
  JobCrewRole,
  JobStage,
  JobPhotoCategory,
  JobSignatureType,
  ChecklistItem,
} from "@/domain/entities/job-sheet";

export interface ListJobSheetsArgs {
  status?: JobStatus;
  page: number;
  pageSize: number;
}

export interface ListJobSheetsResult {
  records: JobSheetRecord[];
  total: number;
}

export interface JobSheetRepository {
  create(input: JobSheetInput): Promise<JobSheetRecord>;
  createFromQuote(quoteRequestId: string, extra: Partial<JobSheetInput>): Promise<JobSheetRecord>;
  findById(id: string): Promise<JobSheetRecord | null>;
  list(args: ListJobSheetsArgs): Promise<ListJobSheetsResult>;
  update(id: string, input: Partial<JobSheetInput>): Promise<JobSheetRecord>;
  updateStatus(id: string, status: JobStatus): Promise<JobSheetRecord>;
  updateChecklist(id: string, checklist: ChecklistItem[]): Promise<JobSheetRecord>;
  updateCrewNotes(id: string, crewNotes: string): Promise<JobSheetRecord>;
  countByStatus(): Promise<Record<JobStatus, number>>;

  assignCrew(jobSheetId: string, crewId: string, role: JobCrewRole): Promise<JobSheetRecord>;
  unassignCrew(jobSheetId: string, crewId: string): Promise<JobSheetRecord>;

  assignVehicle(jobSheetId: string, vehicleId: string): Promise<JobSheetRecord>;
  unassignVehicle(jobSheetId: string, vehicleId: string): Promise<JobSheetRecord>;

  clockIn(jobSheetId: string, crewId: string, stage: JobStage, notes?: string): Promise<JobSheetRecord>;
  clockOut(jobSheetId: string, timeLogId: string, notes?: string): Promise<JobSheetRecord>;

  addPhoto(jobSheetId: string, category: JobPhotoCategory, dataUrl: string, caption?: string): Promise<JobSheetRecord>;
  deletePhoto(jobSheetId: string, photoId: string): Promise<JobSheetRecord>;

  addSignature(jobSheetId: string, type: JobSignatureType, signedName: string, dataUrl: string): Promise<JobSheetRecord>;

  addCharge(jobSheetId: string, label: string, amountPence: number, note?: string): Promise<JobSheetRecord>;
  deleteCharge(jobSheetId: string, chargeId: string): Promise<JobSheetRecord>;
}
