import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../src/app.js";

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

describe("API", () => {
  it("GET /api/health", async () => {
    const res = await app.inject({ method: "GET", url: "/api/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "ok" });
  });

  it("rejects unauthenticated access to assets", async () => {
    const res = await app.inject({ method: "GET", url: "/api/assets" });
    expect(res.statusCode).toBe(401);
  });

  it("forbids customers from registering assets", async () => {
    const token = app.jwt.sign({ sub: "u1", role: "customer", organizationId: "o1" });
    const res = await app.inject({ method: "POST", url: "/api/assets", headers: { authorization: `Bearer ${token}` } });
    expect(res.statusCode).toBe(403);
  });
});
