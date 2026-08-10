import { NextResponse } from "next/server";
import { customFieldFormSchema } from "@/application/dto/custom-field-schema";
import { customFieldRepository } from "@/infrastructure/repositories/custom-field-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ step: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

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

  const existing = await customFieldRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Field not found" }, { status: 404 });
  }

  const updated = await customFieldRepository.update(id, parsed.data);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ step: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await customFieldRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Field not found" }, { status: 404 });
  }

  await customFieldRepository.delete(id);
  return NextResponse.json({ ok: true });
}
