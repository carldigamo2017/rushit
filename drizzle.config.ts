import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config ({ path: ".env.local"});

export default defineConfig({
  dialect: "mysql", // "mysql" | "sqlite" | "postgresql"
  schema: "./src/db/schema/*.ts",
  out: "./drizzle",
  dbCredentials: {
    host: process.env.DATABASE_HOST!,
    user: process.env.DATABASE_USER!,
    database: process.env.DATABASE_NAME!,
    password: process.env.DATABASE_PASSWORD!,
    port: process.env.DATABASE_PORT as number | undefined
  },
});