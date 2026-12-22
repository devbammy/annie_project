import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Every test file gets its own fresh in-memory PGlite database (see src/db/client.ts).
    env: { NODE_ENV: "test", DATABASE_URL: "memory://", JWT_SECRET: "test-secret-at-least-16-chars" },
  },
});
