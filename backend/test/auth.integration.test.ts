/**
 * Integration test: runs against a fresh in-memory PGlite database (DATABASE_URL=memory://, see vitest.config.ts).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import { buildApp } from "../src/app.js";
import { db, closeDb } from "../src/db/client.js";
import { runMigrations } from "../src/db/migrate.js";
import { organizations, users } from "../src/db/schema.js";

const PASSWORD = "integration-test-pw";
let app: FastifyInstance;
let orgId: string;

beforeAll(async () => {
  await runMigrations();
  const [org] = await db.insert(organizations).values({ name: "Test Oy", country: "FI" }).returning();
  orgId = org!.id;
  await db.insert(users).values({
    email: "customer@test.local",
    passwordHash: await bcrypt.hash(PASSWORD, 4),
    fullName: "Test Customer",
    role: "customer",
    organizationId: orgId,
  });
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
  await closeDb();
});

function login(email: string, password: string) {
  return app.inject({ method: "POST", url: "/api/auth/login", payload: { email, password } });
}

describe("POST /api/auth/login", () => {
  it("returns a token for the right password", async () => {
    const res = await login("customer@test.local", PASSWORD);
    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ email: "customer@test.local", role: "customer" });
    expect(res.json().token).toEqual(expect.any(String));
  });

  it("accepts the email in any letter case", async () => {
    expect((await login("Customer@Test.Local", PASSWORD)).statusCode).toBe(200);
  });

  it("rejects a wrong password", async () => {
    expect((await login("customer@test.local", "wrong")).statusCode).toBe(401);
  });

  it("rejects an unknown email with the same message", async () => {
    const res = await login("nobody@test.local", PASSWORD);
    expect(res.statusCode).toBe(401);
    expect(res.json().error).toBe("Invalid email or password");
  });

  it("rejects a malformed body", async () => {
    expect((await login("not-an-email", "")).statusCode).toBe(400);
  });
});

describe("GET /api/auth/me", () => {
  it("returns role and organization from the token", async () => {
    const { token } = (await login("customer@test.local", PASSWORD)).json();
    const res = await app.inject({ method: "GET", url: "/api/auth/me", headers: { authorization: `Bearer ${token}` } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ role: "customer", organizationId: orgId });
  });
});
