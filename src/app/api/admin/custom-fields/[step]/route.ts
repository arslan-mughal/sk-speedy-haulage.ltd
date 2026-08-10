import { NextResponse } from "next/server";
import { customFieldFormSchema, customFieldStepSchema } from "@/application/dto/custom-field-schema";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function GET(_request: Request, { params }: { params: Promise<{ step: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const stepParsed = customFieldStepSchema.safeParse((await params).step);
  if (!stepParsed.success) {
    return NextResponse.json({ error: "Unknown step" }, { status: 404 });
  }

  const fields = await customFieldRepository.listByStep(stepParsed.data);
  return NextResponse.json(fields);
}

export async function POST(request: Request, { params }: { params: Promise<{ step: string }> }) {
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

  const parsed = customFieldFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid field", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const created = await customFieldRepository.create(stepParsed.data, parsed.data);
  return NextResponse.json(created, { status: 201 });
}
