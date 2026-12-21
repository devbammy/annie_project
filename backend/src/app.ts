import Fastify, { type FastifyServerOptions } from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { config } from "./config.js";
import authPlugin from "./plugins/auth.js";
import healthRoutes from "./modules/health/routes.js";
import authRoutes from "./modules/auth/routes.js";
import assetRoutes from "./modules/assets/routes.js";
import custodyRoutes from "./modules/custody/routes.js";
import erasureRoutes from "./modules/erasure/routes.js";
import reportRoutes from "./modules/reports/routes.js";
import verifyRoutes from "./modules/verify/routes.js";

export async function buildApp(opts: FastifyServerOptions = {}) {
  const app = Fastify(opts);

  await app.register(cors, { origin: config.CORS_ORIGIN });
  await app.register(swagger, {
    openapi: { info: { title: "ITAD Reporting & Erasure-Certificate API", version: "0.1.0" } },
  });
  await app.register(swaggerUi, { routePrefix: "/docs" });
  await app.register(authPlugin);

  await app.register(
    async (api) => {
      await api.register(healthRoutes);
      await api.register(authRoutes);
      await api.register(assetRoutes);
      await api.register(custodyRoutes);
      await api.register(erasureRoutes);
      await api.register(reportRoutes);
      await api.register(verifyRoutes);
    },
    { prefix: "/api" },
  );

  return app;
}
