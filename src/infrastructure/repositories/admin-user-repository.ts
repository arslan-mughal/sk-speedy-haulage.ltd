import { prisma } from "@/infrastructure/db/prisma";
import { verifyPassword } from "@/infrastructure/auth/password";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<AuthenticatedAdmin | null> {
  const admin = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  if (!admin) return null;

  const valid = await verifyPassword(password, admin.passwordHash);
  if (!valid) return null;

  return { id: admin.id, email: admin.email, name: admin.name };
}
