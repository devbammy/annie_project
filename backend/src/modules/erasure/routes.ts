import type { FastifyInstance } from "fastify";
import { notImplemented } from "../../lib/http.js";

export default async function erasureRoutes(app: FastifyInstance) {
  const staff = { preHandler: app.requireRole("admin", "technician") };

  // TODO: record a manual erasure result for a storage device
  app.post("/erasure-records", staff, async (_req, reply) => notImplemented(reply));
  // TODO: import raw nwipe / nvme-cli logs (parsers in ./importers), match drive by serial number
  app.post("/erasure-records/import", staff, async (_req, reply) => notImplemented(reply));
}
