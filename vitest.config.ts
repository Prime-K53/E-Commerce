import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const src = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": src },
  },
  test: {
    environment: "node",
    globals: false,
    fileParallelism: false,
    globalSetup: ["./tests/global-setup.ts"],
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts"],
    testTimeout: 20000,
    env: {
      DATABASE_URL: "file:./test.db",
      ADMIN_PASSWORD: "test-admin-password",
      SESSION_SECRET: "test-session-secret-0123456789abcdef",
      APP_URL: "http://localhost:5282",
    },
  },
});