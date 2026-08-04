import { NextResponse } from "next/server";
import { legalPageRepository } from "@/infrastructure/repositories/legal-page-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const pages = await legalPageRepository.getAll();
  return NextResponse.json(pages);
}
