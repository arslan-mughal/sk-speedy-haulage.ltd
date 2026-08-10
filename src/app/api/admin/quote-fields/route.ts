import { NextResponse } from "next/server";
import { fieldConfigRepository } from "@/infrastructure/repositories/field-config-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const fields = await fieldConfigRepository.listAll();
  return NextResponse.json(fields);
}
