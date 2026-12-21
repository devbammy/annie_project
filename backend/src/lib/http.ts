import type { FastifyReply } from "fastify";

/** Placeholder for endpoints whose shape is defined but whose logic is still to be built. */
export function notImplemented(reply: FastifyReply) {
  return reply.code(501).send({ error: "Not implemented yet" });
}
