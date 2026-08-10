import { renderToBuffer } from "@react-pdf/renderer";
import type { InvoiceRecord } from "@/domain/entities/invoice";
import type { SiteSettings } from "@/domain/entities/site-settings";
import { InvoicePdfDocument } from "@/infrastructure/pdf/invoice-pdf-document";

export async function generateInvoicePdf(settings: SiteSettings, invoice: InvoiceRecord): Promise<Buffer> {
  return renderToBuffer(<InvoicePdfDocument settings={settings} invoice={invoice} />);
}
