import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: "src/tests",
  // Run by Vitest.
  testIgnore: "unit/**",
  outputDir: "src/tests/__results__",
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{arg}{ext}",
  // Strict enough to notice small color changes.
  expect: { toHaveScreenshot: { threshold: 0.02 } },
  use: {
    baseURL,
    colorScheme: "dark",
    viewport: { width: 1440, height: 900 },
  },
  // Tests run against the production build, as that is what gets deployed.
  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    url: baseURL,
    // Disables basic auth, regardless of local .env files.
    env: { BASIC_AUTH_USER: "", BASIC_AUTH_PASSWORD: "" },
  },
});
