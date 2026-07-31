import { NextResponse } from "next/server";
import { quoteFormSchema } from "@/application/dto/quote-schema";
import { submitQuoteRequest } from "@/application/use-cases/submit-quote-request";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { getPricingRates } from "@/infrastructure/repositories/pricing-settings-repository";

const repository = new PrismaQuoteRepository();

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = quoteFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid quote request", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const rates = await getPricingRates();
    const record = await submitQuoteRequest(repository, parsed.data, rates);
    return NextResponse.json(
      {
        reference: record.reference,
        estimatedPriceLowPence: record.estimatedPriceLowPence,
        estimatedPriceHighPence: record.estimatedPriceHighPence,
        vehicleRecommendation: record.vehicleRecommendation,
        crewSize: record.crewSize,
        breakdown: record.breakdown,
        vatEnabled: record.vatEnabled,
        vatRatePercent: record.vatRatePercent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to submit quote request", error);
    return NextResponse.json(
      { error: "Something went wrong generating your quote. Please try again." },
      { status: 500 }
    );
  }
}
