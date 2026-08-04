import { NextResponse } from "next/server";
import { legalPageFormSchema, legalPageSlugSchema } from "@/application/dto/legal-page-schema";
import { legalPageRepository } from "@/infrastructure/repositories/legal-page-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { slug: rawSlug } = await params;
  const slugParsed = legalPageSlugSchema.safeParse(rawSlug);
  if (!slugParsed.success) {
    return NextResponse.json({ error: "Unknown legal page" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = legalPageFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid page content", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const updated = await legalPageRepository.update(slugParsed.data, parsed.data);
  return NextResponse.json(updated);
}
