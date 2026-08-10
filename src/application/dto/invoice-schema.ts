import { z } from "zod";
import { INVOICE_PAYMENT_METHODS, INVOICE_STATUSES } from "@/domain/entities/invoice";

export const invoiceLineItemSchema = z.object({
  description: z.string().min(1, "Enter a description").max(200),
  quantity: z.number().int().min(1).max(9999),
  unitPricePence: z.number().int().min(0),
});

export const invoiceFormSchema = z.object({
  jobSheetId: z.string().min(1).optional(),

  customerName: z.string().min(2, "Enter the customer's name").max(120),
  customerEmail: z.string().email("Enter a valid email address"),
  customerPhone: z.string().trim().min(10, "Enter a valid UK phone number").max(20),
  billingAddress: z.string().max(500).optional(),

  issueDate: z.string().optional(),
  dueDate: z.string().optional(),

  vatRate: z.number().int().min(0).max(100),

  notes: z.string().max(2000).optional(),
  paymentTerms: z.string().max(200).optional(),

  lineItems: z.array(invoiceLineItemSchema).min(1, "Add at least one line item"),
});

export const invoiceUpdateSchema = invoiceFormSchema
  .omit({ lineItems: true, jobSheetId: true })
  .partial();

export const invoiceStatusUpdateSchema = z.object({
  status: z.enum(INVOICE_STATUSES),
});

export const invoicePaymentSchema = z.object({
  amountPence: z.number().int().min(1),
  method: z.enum(INVOICE_PAYMENT_METHODS),
  paidAt: z.string().optional(),
  note: z.string().max(300).optional(),
});
