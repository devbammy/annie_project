/**
 * Database connection. DATABASE_URL decides the driver:
 *
 *  - postgres://… or postgresql://…  → real PostgreSQL server via node-postgres (e.g. Neon in production;
 *                                       add ?sslmode=require for Neon)
 *  - memory://                        → PGlite in memory (tests; data is lost on exit)
 *  - any other value, e.g. ./.data/pglite → PGlite stored in that folder (local development, nothing to install).
 *                                       Relative paths are resolved from the backend/ folder.
 *
 * PGlite is PostgreSQL compiled to WebAssembly, so the same schema and SQL migrations work with both.
 * Note: a PGlite folder can only be opened by one process at a time.
 */
import { fileURLToPath } from "node:url";
import path from "node:path";
import { mkdirSync } from "node:fs";
import pg from "pg";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { config } from "../config.js";
import * as schema from "./schema.js";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
export type DbDriver = "postgres" | "pglite";

const backendRoot = fileURLToPath(new URL("../../", import.meta.url));

function connect(url: string): { db: Db; driver: DbDriver; close: () => Promise<void> } {
  if (/^postgres(ql)?:\/\//.test(url)) {
    // The pool connects lazily: importing this module does not need a running server.
    const pool = new pg.Pool({ connectionString: url });
    return { db: drizzlePg(pool, { schema }) as unknown as Db, driver: "postgres", close: () => pool.end() };
  }

  const dataDir = url === "memory://" ? url : path.resolve(backendRoot, url);
  if (dataDir !== "memory://") mkdirSync(path.dirname(dataDir), { recursive: true }); // PGlite only creates the last folder
  const client = new PGlite(dataDir);
  return { db: drizzlePglite(client, { schema }) as unknown as Db, driver: "pglite", close: () => client.close() };
}

const connection = connect(config.DATABASE_URL);

export const db: Db = connection.db;
export const dbDriver: DbDriver = connection.driver;
export const closeDb = connection.close;
