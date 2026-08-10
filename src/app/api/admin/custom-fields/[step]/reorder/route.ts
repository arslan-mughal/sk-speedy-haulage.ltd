import { NextResponse } from "next/server";
import { customFieldReorderSchema, customFieldStepSchema } from "@/application/dto/custom-field-schema";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function PUT(request: Request, { params }: { params: Promise<{ step: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const stepParsed = customFieldStepSchema.safeParse((await params).step);
  if (!stepParsed.success) {
    return NextResponse.json({ error: "Unknown step" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = customFieldReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid reorder payload", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  await customFieldRepository.reorder(stepParsed.data, parsed.data.orderedIds);
  return NextResponse.json({ ok: true });
}
