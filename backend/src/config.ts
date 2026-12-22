import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(3000),
  /** PGlite folder (default), "memory://", or a postgres:// URL — see db/client.ts. */
  DATABASE_URL: z.string().default("./.data/pglite"),
  JWT_SECRET: z.string().min(16).default("dev-only-change-me-please"),
  /** Base URL printed into QR codes on certificates, pointing at the public verify page. */
  PUBLIC_VERIFY_URL: z.string().default("http://localhost:5173/verify"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
});

export type Config = z.infer<typeof EnvSchema>;

export const config: Config = EnvSchema.parse(process.env);
