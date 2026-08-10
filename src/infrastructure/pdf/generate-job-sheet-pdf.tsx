import { renderToBuffer } from "@react-pdf/renderer";
import type { JobSheetRecord } from "@/domain/entities/job-sheet";
import { JobSheetPdfDocument } from "@/infrastructure/pdf/job-sheet-pdf-document";

export async function generateJobSheetPdf(brandName: string, record: JobSheetRecord): Promise<Buffer> {
  return renderToBuffer(<JobSheetPdfDocument brandName={brandName} record={record} />);
}
