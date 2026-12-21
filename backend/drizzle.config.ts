import { defineConfig } from "drizzle-kit";

try {
  process.loadEnvFile("../.env");
} catch {
  // No .env file: fall back to the environment / default below.
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://itad:itad@localhost:5432/itad",
  },
});
