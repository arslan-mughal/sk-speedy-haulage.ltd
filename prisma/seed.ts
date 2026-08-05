import "dotenv/config"; // Must be at the top to load .env variables
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hashPassword } from "../src/infrastructure/auth/password";

// Set up the PostgreSQL pool and Prisma adapter for Neon
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running the seed script."
    );
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.adminUser.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash },
    create: {
      email: email.toLowerCase(),
      passwordHash,
      name: "Admin",
    },
  });

  console.log(`Admin user ready: ${admin.email}`);

  const defaultCrewOptions: { value: string; label: string; description: string; sortOrder: number }[] = [
    { value: "self-loading", label: "Self Loading", description: "Van only — you load and unload", sortOrder: 0 },
    { value: "1-man-van", label: "1 Man + Van", description: "One driver/loader with the van", sortOrder: 1 },
    { value: "2-man-van", label: "2 Man + Van", description: "Two-person crew with the van", sortOrder: 2 },
    { value: "3-man-van", label: "3 Man + Van", description: "Three-person crew with the van", sortOrder: 3 },
  ];

  for (const option of defaultCrewOptions) {
    await prisma.crewOption.upsert({
      where: { value: option.value },
      update: {},
      create: { ...option, enabled: true },
    });
  }

  console.log(`Seeded ${defaultCrewOptions.length} default crew options`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });