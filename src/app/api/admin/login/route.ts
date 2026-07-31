import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticateAdmin } from "@/infrastructure/repositories/admin-user-repository";
import {
  ADMIN_SESSION_COOKIE,
  SESSION_COOKIE_MAX_AGE,
  createAdminSessionToken,
} from "@/infrastructure/auth/session";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter an email and password" }, { status: 422 });
  }

  const admin = await authenticateAdmin(parsed.data.email, parsed.data.password);
  if (!admin) {
    return NextResponse.json({ error: "Incorrect email or password" }, { status: 401 });
  }

  const token = await createAdminSessionToken({
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  });

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
  return response;
}
