import { NextResponse } from "next/server";
import { quoteOptionReorderSchema, quoteOptionGroupSchema } from "@/application/dto/quote-option-schema";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function PUT(request: Request, { params }: { params: Promise<{ group: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const groupParsed = quoteOptionGroupSchema.safeParse((await params).group);
  if (!groupParsed.success) {
    return NextResponse.json({ error: "Unknown option group" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = quoteOptionReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid reorder payload", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  await quoteOptionRepository.reorder(groupParsed.data, parsed.data.orderedIds);
  return NextResponse.json({ ok: true });
}
