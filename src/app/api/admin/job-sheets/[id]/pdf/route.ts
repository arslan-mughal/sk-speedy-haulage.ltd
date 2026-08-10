import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { generateJobSheetPdf } from "@/infrastructure/pdf/generate-job-sheet-pdf";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaJobSheetRepository();

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const record = await repository.findById(id);
  if (!record) return NextResponse.json({ error: "Job sheet not found" }, { status: 404 });

  const settings = await getSiteSettings();
  const buffer = await generateJobSheetPdf(settings.name, record);

  // Buffer isn't structurally assignable to BodyInit under current
  // TS/@types/node — Buffer<ArrayBufferLike> vs the DOM lib's stricter
  // ArrayBufferView<ArrayBuffer>. Wrapping in Uint8Array copies the bytes
  // into a plain, correctly-typed view that Response/NextResponse accept.
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${record.jobNumber}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
