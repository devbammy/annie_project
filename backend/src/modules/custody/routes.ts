import type { FastifyInstance } from "fastify";
import { notImplemented } from "../../lib/http.js";

/** Chain-of-custody events are append-only and hash-chained (see lib/hash.ts). */
export default async function custodyRoutes(app: FastifyInstance) {
  // TODO: return events in sequence order + result of findBrokenLink() as `chainValid`
  app.get("/assets/:id/custody-events", { preHandler: app.authenticate }, async (_req, reply) =>
    notImplemented(reply),
  );
  // TODO: append event: read last event in a transaction, compute custodyEventHash(), insert
  app.post(
    "/assets/:id/custody-events",
    { preHandler: app.requireRole("admin", "technician") },
    async (_req, reply) => notImplemented(reply),
  );
}
