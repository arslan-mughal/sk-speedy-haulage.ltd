import { NextResponse } from "next/server";
import { crewOptionFormSchema } from "@/application/dto/crew-option-schema";
import { crewOptionRepository } from "@/infrastructure/repositories/crew-option-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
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

  const parsed = crewOptionFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid crew option", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const updated = await crewOptionRepository.update(id, parsed.data);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Crew option not found" }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await crewOptionRepository.delete(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Crew option not found" }, { status: 404 });
  }
}
