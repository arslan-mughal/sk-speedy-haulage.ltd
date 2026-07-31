// 1. Force load the .env file before anything else runs
import "dotenv/config"; 
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // 2. Explicitly map your schema path
  schema: "prisma/schema.prisma", 
  
  migrations: {
    path: "prisma/migrations",
  },
  
  datasource: {
    // 3. Use the Prisma env helper to load your string safely
    url: env("DATABASE_URL"), 
  },
});
