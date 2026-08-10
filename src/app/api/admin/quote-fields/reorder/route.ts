import { NextResponse } from "next/server";
import { fieldConfigReorderSchema, quoteStepSchema } from "@/application/dto/field-config-schema";
import { fieldConfigRepository } from "@/infrastructure/repositories/field-config-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const stepParsed = quoteStepSchema.safeParse((body as { step?: unknown })?.step);
  if (!stepParsed.success) {
    return NextResponse.json({ error: "Unknown step" }, { status: 400 });
  }

  const parsed = fieldConfigReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid reorder payload", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  await fieldConfigRepository.reorder(stepParsed.data, parsed.data.orderedFieldKeys);
  return NextResponse.json({ ok: true });
}
