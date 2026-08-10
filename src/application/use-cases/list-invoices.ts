import type {
  InvoiceRepository,
  ListInvoicesArgs,
  ListInvoicesResult,
} from "@/application/ports/invoice-repository";

export async function listInvoices(
  repository: InvoiceRepository,
  args: ListInvoicesArgs
): Promise<ListInvoicesResult> {
  return repository.list(args);
}
