import type { FastifyInstance } from "fastify";
import { notImplemented } from "../../lib/http.js";

/**
 * Customers see only assets of their own organization (req.user.organizationId);
 * staff (admin/technician) can see and register assets for all organizations.
 */
export default async function assetRoutes(app: FastifyInstance) {
  const anyUser = { preHandler: app.authenticate };
  const staff = { preHandler: app.requireRole("admin", "technician") };

  // TODO: list with filters (status, category, date range) + pagination
  app.get("/assets", anyUser, async (_req, reply) => notImplemented(reply));
  // TODO: asset detail incl. storage devices, custody events and erasure records
  app.get("/assets/:id", anyUser, async (_req, reply) => notImplemented(reply));
  // TODO: register a received asset (+ its storage devices)
  app.post("/assets", staff, async (_req, reply) => notImplemented(reply));
}
