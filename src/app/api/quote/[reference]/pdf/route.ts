import { NextResponse } from "next/server";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { generateQuotePdf } from "@/infrastructure/pdf/generate-quote-pdf";

const repository = new PrismaQuoteRepository();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ reference: string }> }
) {
  const { reference } = await params;

  const record = await repository.findByReference(reference);
  if (!record) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }

  const [settings, customFieldsCatalog] = await Promise.all([
    getSiteSettings(),
    customFieldRepository.listAll(),
  ]);
  const buffer = await generateQuotePdf(settings.name, record, customFieldsCatalog);

  // Buffer isn't structurally assignable to BodyInit under current
  // TS/@types/node — Buffer<ArrayBufferLike> vs the DOM lib's stricter
  // ArrayBufferView<ArrayBuffer>. Wrapping in Uint8Array copies the bytes
  // into a plain, correctly-typed view that Response/NextResponse accept.
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${record.reference}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
