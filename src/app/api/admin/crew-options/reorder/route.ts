import { NextResponse } from "next/server";
import { crewOptionReorderSchema } from "@/application/dto/crew-option-schema";
import { crewOptionRepository } from "@/infrastructure/repositories/crew-option-repository";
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

  const parsed = crewOptionReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid reorder payload", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  await crewOptionRepository.reorder(parsed.data.orderedIds);
  return NextResponse.json({ ok: true });
}
