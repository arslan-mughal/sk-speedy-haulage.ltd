import { CheckCircle2, Phone, Mail, Download } from "lucide-react";
import { toTelHref } from "@/lib/format";
import { WhatsAppIcon } from "@/presentation/components/ui/whatsapp-icon";
import { buttonVariants } from "@/presentation/components/ui/button";
import { cn } from "@/lib/utils";

export interface QuoteResult {
  reference: string;
}

interface ContactInfo {
  phone: string;
  email: string;
  whatsappNumber?: string;
}

export function QuoteSubmittedCard({
  result,
  contact,
}: {
  result: QuoteResult;
  contact: ContactInfo;
}) {
  const whatsappMessage = encodeURIComponent(
    `Hi, I'd like to follow up on my quote request ${result.reference}.`
  );

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-ink/10 bg-white p-8">
      <div className="flex items-center gap-3 text-success">
        <CheckCircle2 className="h-6 w-6" />
        <span className="text-sm font-semibold">Quote reference {result.reference}</span>
      </div>

      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink">
          Thanks — we&apos;ve got your details
        </h2>
        <p className="mt-2 text-sm text-slate">
          No price is calculated automatically — our team reviews every request and gets back
          to you with a proper quote, tailored to your move. Keep hold of your reference{" "}
          <strong className="text-ink">{result.reference}</strong> for when you get in touch.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
        <a
          href={toTelHref(contact.phone)}
          className={cn(buttonVariants({ size: "sm" }), "h-auto w-full whitespace-normal py-2.5 text-center leading-tight")}
        >
          <Phone className="h-4 w-4 shrink-0" /> Call
        </a>
        {contact.whatsappNumber && (
          <a
            href={`https://wa.me/${contact.whatsappNumber}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-auto w-full whitespace-normal border-[#25D366] py-2.5 text-center leading-tight text-[#128C7E] hover:bg-[#25D366]/10"
            )}
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" /> WhatsApp
          </a>
        )}
        <a
          href={`mailto:${contact.email}?subject=Quote ${result.reference}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-auto w-full whitespace-normal py-2.5 text-center leading-tight")}
        >
          <Mail className="h-4 w-4 shrink-0" /> Email
        </a>
        <a
          href={`/api/quote/${result.reference}/pdf`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-auto w-full whitespace-normal py-2.5 text-center leading-tight")}
        >
          <Download className="h-4 w-4 shrink-0" /> Download PDF
        </a>
      </div>
    </div>
  );
}
