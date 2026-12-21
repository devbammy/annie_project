import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.string().default("postgres://itad:itad@localhost:5432/itad"),
  JWT_SECRET: z.string().min(16).default("dev-only-change-me-please"),
  /** Base URL printed into QR codes on certificates, pointing at the public verify page. */
  PUBLIC_VERIFY_URL: z.string().default("http://localhost:5173/verify"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
});

export type Config = z.infer<typeof EnvSchema>;

export const config: Config = EnvSchema.parse(process.env);
