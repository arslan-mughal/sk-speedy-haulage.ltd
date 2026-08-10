import { renderToBuffer } from "@react-pdf/renderer";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { QuotePdfDocument } from "@/infrastructure/pdf/quote-pdf-document";

export async function generateQuotePdf(
  brandName: string,
  record: QuoteRequestRecord,
  customFieldsCatalog: CustomFieldRecord[] = []
): Promise<Buffer> {
  return renderToBuffer(
    <QuotePdfDocument brandName={brandName} record={record} customFieldsCatalog={customFieldsCatalog} />
  );
}
