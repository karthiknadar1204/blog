import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3199";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 }, colorScheme: "light" } },
    { name: "mobile", use: { viewport: { width: 360, height: 780 }, colorScheme: "dark" } },
  ],
  webServer: {
    command: "bun run build && cp -R .next/static .next/standalone/.next/ && node .next/standalone/server.js",
    env: { HOSTNAME: "127.0.0.1", PORT: "3199" },
    url: baseURL,
    timeout: 120_000,
  },
});
