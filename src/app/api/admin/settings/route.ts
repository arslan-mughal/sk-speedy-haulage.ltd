import { NextResponse } from "next/server";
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
    whatsappNumber: parsed.data.whatsappNumber || undefined,
    addressLine1: parsed.data.addressLine1 || undefined,
    addressLocality: parsed.data.addressLocality || undefined,
    addressPostcode: parsed.data.addressPostcode || undefined,
    facebookUrl: parsed.data.facebookUrl || undefined,
    instagramUrl: parsed.data.instagramUrl || undefined,
    quoteReferencePrefix: parsed.data.quoteReferencePrefix || undefined,
  });
  return NextResponse.json(updated);
}
