// If you updated your schema to use a custom output (which is recommended in Prisma 7), 
// change this import to your local path (e.g., import { PrismaClient } from '../generated/prisma/client')

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// 1. You no longer need to import or instantiate `Pool` from 'pg'.
// 2. Pass the configuration object directly into PrismaPg.
const adapter = new PrismaPg({ 
  connectionString: process.env.DATABASE_URL 
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;