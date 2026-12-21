import type { FastifyInstance } from "fastify";
import { notImplemented } from "../../lib/http.js";

/**
 * Public (no login): the QR code on every PDF points here.
 * GET  /verify/:code         -> document metadata + status (valid / revoked / unknown)
 * POST /verify/:code/file    -> upload a PDF, compare its SHA-256 with the stored hash
 */
export default async function verifyRoutes(app: FastifyInstance) {
  app.get("/verify/:code", async (_req, reply) => notImplemented(reply));
  app.post("/verify/:code/file", async (_req, reply) => notImplemented(reply));
}
