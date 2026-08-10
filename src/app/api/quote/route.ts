import { NextResponse } from "next/server";
import { buildQuoteFormSchema } from "@/application/dto/quote-schema";
import { submitQuoteRequest } from "@/application/use-cases/submit-quote-request";
import { notifyQuoteRequest } from "@/application/use-cases/notify-quote-request";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { fieldConfigRepository } from "@/infrastructure/repositories/field-config-repository";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { checkSpamGuard, HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/get-client-ip";

const repository = new PrismaQuoteRepository();
const mailer = new NodemailerMailer();

const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 }; // 5 quote requests/hour/IP

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`quote:${ip}`, RATE_LIMIT);
  if (rateLimit.limited) {
    return NextResponse.json(
      { error: "Too many quote requests submitted. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const rawBody = body as Record<string, unknown>;
  const spamCheck = checkSpamGuard({
    honeypot: rawBody[HONEYPOT_FIELD_NAME],
    formRenderedAt: rawBody[FORM_TIMESTAMP_FIELD_NAME],
  });
  if (spamCheck.spam) {
    if (spamCheck.reason === "honeypot") {
      // Don't tip off the bot — pretend the request succeeded with a
      // reference nobody will ever look up, but never persist or email it.
      console.warn("Quote wizard: honeypot triggered, discarding silently");
      return NextResponse.json({ reference: "N/A" }, { status: 201 });
    }
    console.warn(`Quote wizard: spam guard rejected submission (${spamCheck.reason})`);
    return NextResponse.json(
      {
        error:
          "Something went wrong submitting your request. Please refresh the page and try again.",
      },
      { status: 422 }
    );
  }

  // Validate against the CURRENT admin field configuration, not a static
  // schema — required/optional per field can change from /admin/quote-fields
  // at any time, and the client already validated against the same source.
  const fieldConfigs = await fieldConfigRepository.listAsMap();
  const enabledCustomFieldsByStep = await customFieldRepository.listEnabledByStepAll();
  const enabledCustomFields = Object.values(enabledCustomFieldsByStep).flat();
  const parsed = buildQuoteFormSchema(fieldConfigs, enabledCustomFields).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid quote request", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  // Defense in depth for "select" custom fields: a submitted value must be
  // one of the choices the admin actually configured for it (same idea as
  // crewSize/officeSize/packingType below — never trust a client-sent
  // label or value for an admin-managed choice list).
  for (const field of enabledCustomFields) {
    if (field.type !== "select") continue;
    const value = parsed.data.customFields?.[field.key];
    if (value === undefined || value === null || value === "") continue;
    if (!field.options?.includes(String(value))) {
      return NextResponse.json(
        {
          error: "Invalid quote request",
          issues: [{ path: ["customFields", field.key], message: `Choose a valid option for ${field.label}` }],
        },
        { status: 422 }
      );
    }
  }

  // Resolve each admin-managed option's current label server-side rather
  // than trusting a client-submitted one — also catches an option that was
  // deleted or disabled between page load and submission.
  let crewSizeLabel: string | undefined;
  if (parsed.data.crewSize) {
    const crewOption = await quoteOptionRepository.findByValue("crew-size", parsed.data.crewSize);
    if (!crewOption || !crewOption.enabled) {
      return NextResponse.json(
        { error: "Invalid quote request", issues: [{ path: ["crewSize"], message: "Select a valid crew / van size" }] },
        { status: 422 }
      );
    }
    crewSizeLabel = crewOption.label;
  }

  let officeSizeLabel: string | undefined;
  if (parsed.data.propertyType === "OFFICE" && parsed.data.office) {
    const officeOption = await quoteOptionRepository.findByValue("office-size", parsed.data.office.size);
    if (!officeOption || !officeOption.enabled) {
      return NextResponse.json(
        { error: "Invalid quote request", issues: [{ path: ["office", "size"], message: "Select a valid office size" }] },
        { status: 422 }
      );
    }
    officeSizeLabel = officeOption.label;
  }

  let packingTypeLabel: string | undefined;
  if (parsed.data.packingService && parsed.data.packingType) {
    const packingOption = await quoteOptionRepository.findByValue("packing-type", parsed.data.packingType);
    if (!packingOption || !packingOption.enabled) {
      return NextResponse.json(
        { error: "Invalid quote request", issues: [{ path: ["packingType"], message: "Select a valid packing option" }] },
        { status: 422 }
      );
    }
    packingTypeLabel = packingOption.label;
  }

  try {
    const settings = await getSiteSettings();
    const record = await submitQuoteRequest(
      repository,
      {
        ...parsed.data,
        crewSizeLabel,
        office: parsed.data.office ? { ...parsed.data.office, sizeLabel: officeSizeLabel } : undefined,
        packingTypeLabel,
      },
      settings.quoteReferencePrefix
    );

    await notifyQuoteRequest(mailer, settings.name, settings.email, record, enabledCustomFields);

    return NextResponse.json({ reference: record.reference }, { status: 201 });
  } catch (error) {
    console.error("Failed to submit quote request", error);
    return NextResponse.json(
      { error: "Something went wrong submitting your quote. Please try again." },
      { status: 500 }
    );
  }
}
