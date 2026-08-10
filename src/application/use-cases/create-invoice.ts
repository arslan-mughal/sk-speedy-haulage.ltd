import type { InvoiceInput, InvoiceRecord } from "@/domain/entities/invoice";
import type { InvoiceRepository } from "@/application/ports/invoice-repository";

export async function createInvoice(repository: InvoiceRepository, input: InvoiceInput): Promise<InvoiceRecord> {
  return repository.create(input);
}
