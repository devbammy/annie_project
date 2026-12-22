/**
 * Applies the SQL migrations in ./migrations to the database in DATABASE_URL
 * (PGlite folder or PostgreSQL server). Usage: npm run db:migrate
 */
import { fileURLToPath, pathToFileURL } from "node:url";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { db, dbDriver } from "./client.js";

export const migrationsFolder = fileURLToPath(new URL("../../src/db/migrations", import.meta.url));

export async function runMigrations(): Promise<void> {
  // Both migrators read the same folder; the cast is needed because each expects its own driver type.
  if (dbDriver === "pglite") await migratePglite(db as never, { migrationsFolder });
  else await migratePg(db as never, { migrationsFolder });
}

// Run directly: npm run db:migrate
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { closeDb } = await import("./client.js");
  console.log(`Applying migrations (${dbDriver}) ...`);
  await runMigrations();
  await closeDb();
  console.log("Migrations applied.");
}
