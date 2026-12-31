import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // The same alias as in tsconfig.json.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // The other tests are end-to-end tests, run by Playwright.
    include: ["src/tests/unit/**/*.test.ts"],
  },
});
