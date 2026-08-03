import { NextResponse } from "next/server";
import { z } from "zod";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaContactMessageRepository();

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("filter") === "unread";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const result = await repository.list({ unreadOnly, page, pageSize: 10 });
  return NextResponse.json(result);
}

const updateSchema = z.object({
  id: z.string().min(1),
  read: z.boolean(),
});

export async function PATCH(request: Request) {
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

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 422 });
  }

  const updated = await repository.setRead(parsed.data.id, parsed.data.read);
  return NextResponse.json(updated);
}

const deleteSchema = z.object({ id: z.string().min(1) });

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = deleteSchema.safeParse({ id: searchParams.get("id") });
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing id" }, { status: 422 });
  }

  await repository.delete(parsed.data.id);
  return NextResponse.json({ ok: true });
}
