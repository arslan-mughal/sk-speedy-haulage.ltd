import type { ContactMessageRecord } from "@/domain/entities/contact-message";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import type { InvoiceRecord } from "@/domain/entities/invoice";
import type { ReviewRequestRecord } from "@/domain/entities/review";

/** Escapes free-text user input before it's interpolated into an HTML email. */
function escapeHtml(value: string | undefined | null): string {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapes and preserves line breaks for a multi-line free-text block. */
function escapeMultiline(value: string): string {
  return escapeHtml(value).replace(/\n/g, "<br/>");
}

function emailShell(brandName: string, bodyHtml: string): string {
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#F0EEE6;padding:32px 16px;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;">
      <div style="background:#14213D;padding:20px 28px;">
        <span style="color:#FAFAF7;font-size:18px;font-weight:800;">${escapeHtml(brandName)}</span>
      </div>
      <div style="padding:28px;color:#14213D;font-size:15px;line-height:1.6;">
        ${bodyHtml}
      </div>
      <div style="padding:16px 28px;background:#F0EEE6;color:#6B7280;font-size:12px;">
        ${escapeHtml(brandName)} — this is an automated message.
      </div>
    </div>
  </div>`;
}

// --- Contact form ----------------------------------------------------------

export function contactConfirmationEmail(brandName: string, message: ContactMessageRecord) {
  return {
    subject: `We've received your message — ${brandName}`,
    html: emailShell(
      brandName,
      `<p>Hi ${escapeHtml(message.name)},</p>
       <p>Thanks for getting in touch — we've received your message and will come back to you within one working day.</p>
       <p style="background:#F0EEE6;border-radius:8px;padding:12px 16px;color:#6B7280;">${escapeMultiline(message.message)}</p>
       <p>Speak soon,<br/>The ${escapeHtml(brandName)} team</p>`
    ),
  };
}

export function contactNotificationEmail(brandName: string, message: ContactMessageRecord) {
  return {
    subject: `New contact form message from ${message.name}`,
    html: emailShell(
      brandName,
      `<p><strong>${escapeHtml(message.name)}</strong> (${escapeHtml(message.email)}${message.phone ? `, ${escapeHtml(message.phone)}` : ""}) sent a message:</p>
       <p style="background:#F0EEE6;border-radius:8px;padding:12px 16px;">${escapeMultiline(message.message)}</p>`
    ),
  };
}

/** Sent from the admin panel when a team member replies to a contact form message. */
export function contactReplyEmail(brandName: string, message: ContactMessageRecord, replyMessage: string) {
  return {
    subject: `Re: your message to ${brandName}`,
    html: emailShell(
      brandName,
      `<p>Hi ${escapeHtml(message.name)},</p>
       <p>${escapeMultiline(replyMessage)}</p>
       <p style="margin-top:24px;color:#6B7280;font-size:13px;">Your original message:</p>
       <p style="background:#F0EEE6;border-radius:8px;padding:12px 16px;color:#6B7280;font-size:13px;">${escapeMultiline(message.message)}</p>
       <p>Thanks,<br/>The ${escapeHtml(brandName)} team</p>`
    ),
  };
}

// --- Quote requests ----------------------------------------------------------

function propertySummary(record: QuoteRequestRecord): string {
  if (record.propertyType === "HOUSE" && record.house) {
    return `House, ${record.house.bedrooms === 0 ? "studio" : `${record.house.bedrooms} bed`}`;
  }
  if (record.propertyType === "FLAT" && record.flat) {
    return `Flat, ${record.flat.bedrooms === 0 ? "studio" : `${record.flat.bedrooms} bed`}`;
  }
  if (record.propertyType === "OFFICE" && record.office) {
    return `Office, ${record.office.deskCount} desks`;
  }
  return record.propertyType;
}

export function quoteConfirmationEmail(brandName: string, record: QuoteRequestRecord) {
  return {
    subject: `We've received your quote request ${record.reference} — ${brandName}`,
    html: emailShell(
      brandName,
      `<p>Hi ${escapeHtml(record.fullName)},</p>
       <p>Thanks for requesting a quote — here's a summary of what you sent us:</p>
       <table style="width:100%;border-collapse:collapse;margin:16px 0;">
         <tr><td style="padding:6px 0;color:#6B7280;">Reference</td><td style="padding:6px 0;font-weight:700;">${record.reference}</td></tr>
         <tr><td style="padding:6px 0;color:#6B7280;">From</td><td style="padding:6px 0;">${escapeHtml(record.pickup.postcode)}</td></tr>
         <tr><td style="padding:6px 0;color:#6B7280;">To</td><td style="padding:6px 0;">${escapeHtml(record.drop.postcode)}</td></tr>
       </table>
       <p>We'll review the details and get back to you shortly to discuss price and arrangements. Quote your reference <strong>${record.reference}</strong> if you call or email us.</p>
       <p>Thanks,<br/>The ${escapeHtml(brandName)} team</p>`
    ),
  };
}

export function quoteNotificationEmail(brandName: string, record: QuoteRequestRecord) {
  return {
    subject: `New quote request ${record.reference} — ${record.fullName}`,
    html: emailShell(
      brandName,
      `<table style="width:100%;border-collapse:collapse;">
         <tr><td style="padding:6px 0;color:#6B7280;">Reference</td><td style="padding:6px 0;font-weight:700;">${record.reference}</td></tr>
         <tr><td style="padding:6px 0;color:#6B7280;">Customer</td><td style="padding:6px 0;">${escapeHtml(record.fullName)} — ${escapeHtml(record.email)} — ${escapeHtml(record.phone)}</td></tr>
         <tr><td style="padding:6px 0;color:#6B7280;">Route</td><td style="padding:6px 0;">${escapeHtml(record.pickup.postcode)} → ${escapeHtml(record.drop.postcode)}</td></tr>
         <tr><td style="padding:6px 0;color:#6B7280;">Property</td><td style="padding:6px 0;">${propertySummary(record)}</td></tr>
         ${record.crewSizeLabel ? `<tr><td style="padding:6px 0;color:#6B7280;">Crew / van</td><td style="padding:6px 0;">${escapeHtml(record.crewSizeLabel)}</td></tr>` : ""}
       </table>
       <p>No price has been calculated — review the full details and follow up with the customer in the <a href="/admin/leads">admin panel</a>.</p>`
    ),
  };
}

/** Sent from the admin panel when a team member replies to a quote request. */
export function quoteReplyEmail(brandName: string, record: QuoteRequestRecord, replyMessage: string) {
  return {
    subject: `Re: your quote request ${record.reference} — ${brandName}`,
    html: emailShell(
      brandName,
      `<p>Hi ${escapeHtml(record.fullName)},</p>
       <p>${escapeMultiline(replyMessage)}</p>
       <p style="margin-top:24px;color:#6B7280;font-size:13px;">Regarding your quote request <strong>${record.reference}</strong> (${escapeHtml(record.pickup.postcode)} → ${escapeHtml(record.drop.postcode)}).</p>
       <p>Thanks,<br/>The ${escapeHtml(brandName)} team</p>`
    ),
  };
}

// --- Invoices ----------------------------------------------------------

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

/** Sent from the admin panel when an invoice is emailed to the customer (PDF attached separately). */
export function invoiceEmail(brandName: string, invoice: InvoiceRecord) {
  const balance = invoice.totalPence - invoice.amountPaidPence;
  return {
    subject: `Invoice ${invoice.invoiceNumber} from ${brandName}`,
    html: emailShell(
      brandName,
      `<p>Hi ${escapeHtml(invoice.customerName)},</p>
       <p>Please find your invoice attached as a PDF.</p>
       <table style="width:100%;border-collapse:collapse;">
         <tr><td style="padding:6px 0;color:#6B7280;">Invoice</td><td style="padding:6px 0;font-weight:700;">${invoice.invoiceNumber}</td></tr>
         <tr><td style="padding:6px 0;color:#6B7280;">Amount due</td><td style="padding:6px 0;font-weight:700;">${formatPence(balance)}</td></tr>
         ${invoice.dueDate ? `<tr><td style="padding:6px 0;color:#6B7280;">Due date</td><td style="padding:6px 0;">${new Date(invoice.dueDate).toLocaleDateString("en-GB")}</td></tr>` : ""}
       </table>
       ${invoice.paymentTerms ? `<p style="color:#6B7280;font-size:13px;">${escapeHtml(invoice.paymentTerms)}</p>` : ""}
       <p>Thanks,<br/>The ${escapeHtml(brandName)} team</p>`
    ),
  };
}

// --- Reviews -------------------------------------------------------------

/** Sent automatically the moment a job sheet is marked COMPLETED. */
export function reviewRequestEmail(brandName: string, request: ReviewRequestRecord, reviewUrl: string) {
  const firstName = request.customerName.split(" ")[0];
  return {
    subject: `How did we do? — ${brandName}`,
    html: emailShell(
      brandName,
      `<p>Hi ${escapeHtml(firstName)},</p>
       <p>Thanks for moving with us! We'd really appreciate two minutes of your time to tell us how it went — it helps us recognise the crew and improve where we can.</p>
       <p style="text-align:center;margin:28px 0;">
         <a href="${reviewUrl}" style="display:inline-block;background:#F2A900;color:#14213D;font-weight:700;padding:12px 28px;border-radius:8px;text-decoration:none;">Leave a review</a>
       </p>
       <p style="color:#6B7280;font-size:13px;">Or paste this link into your browser: ${reviewUrl}</p>
       <p>Thanks again,<br/>The ${escapeHtml(brandName)} team</p>`
    ),
  };
}
