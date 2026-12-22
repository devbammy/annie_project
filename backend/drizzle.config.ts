import { defineConfig } from "drizzle-kit";

try {
  process.loadEnvFile("../.env");
} catch {
  // No .env file: fall back to the environment / default below.
}

// Used by `npm run db:generate` (needs no database) and `npm run db:studio`.
// Migrations are applied by src/db/migrate.ts, which supports both PGlite and PostgreSQL.
// Studio cannot open the PGlite folder while the backend is running (one process at a time).
const url = process.env.DATABASE_URL ?? "./.data/pglite";
const isPostgres = /^postgres(ql)?:\/\//.test(url);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  ...(isPostgres ? { dbCredentials: { url } } : { driver: "pglite", dbCredentials: { url } }),
});
