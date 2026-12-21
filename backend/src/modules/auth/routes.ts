import type { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/client.js";
import { users } from "../../db/schema.js";

const LoginBody = z.object({ email: z.email(), password: z.string().min(1) });

export default async function authRoutes(app: FastifyInstance) {
  app.post("/auth/login", async (req, reply) => {
    const parsed = LoginBody.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid request body" });

    const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase()));
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return reply.code(401).send({ error: "Invalid email or password" });
    }

    const token = app.jwt.sign({ sub: user.id, role: user.role, organizationId: user.organizationId });
    return { token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } };
  });

  app.get("/auth/me", { preHandler: app.authenticate }, async (req) => req.user);
}
