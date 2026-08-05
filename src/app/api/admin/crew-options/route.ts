import { NextResponse } from "next/server";
import { crewOptionFormSchema } from "@/application/dto/crew-option-schema";
import { crewOptionRepository } from "@/infrastructure/repositories/crew-option-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const options = await crewOptionRepository.listAll();
  return NextResponse.json(options);
}

export async function POST(request: Request) {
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

  const parsed = crewOptionFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid crew option", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const created = await crewOptionRepository.create(parsed.data);
  return NextResponse.json(created, { status: 201 });
}
