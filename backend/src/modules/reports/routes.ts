import type { FastifyInstance } from "fastify";
import { notImplemented } from "../../lib/http.js";

export default async function reportRoutes(app: FastifyInstance) {
  const anyUser = { preHandler: app.authenticate };
  const staff = { preHandler: app.requireRole("admin", "technician") };

  // TODO: list issued documents for the caller's organization
  app.get("/documents", anyUser, async (_req, reply) => notImplemented(reply));
  // TODO: download stored PDF (check organization scope)
  app.get("/documents/:id/pdf", anyUser, async (_req, reply) => notImplemented(reply));
  // TODO: issue erasure certificate for a passed erasure record -> pdf.ts, store sha256 + verification code
  app.post("/documents/erasure-certificates", staff, async (_req, reply) => notImplemented(reply));
  // TODO: generate WEEE/ESG summary for an organization and period (weight per WEEE category, reuse vs recycling rate, ...)
  app.post("/documents/weee-reports", anyUser, async (_req, reply) => notImplemented(reply));
}
