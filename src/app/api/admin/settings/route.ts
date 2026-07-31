import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { settingsFormSchema } from "@/application/dto/settings-schema";
import { settingsRepository } from "@/infrastructure/repositories/settings-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const settings = await settingsRepository.get();
  return NextResponse.json(settings);
}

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

  const parsed = settingsFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid settings", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const updated = await settingsRepository.update({
    ...parsed.data,
    facebookUrl: parsed.data.facebookUrl || undefined,
    instagramUrl: parsed.data.instagramUrl || undefined,
  });

  // Purge the entire site cache to reflect global setting changes instantly
  revalidatePath("/", "layout");

  return NextResponse.json(updated);
}