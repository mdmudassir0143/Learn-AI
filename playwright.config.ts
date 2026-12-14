import { defineConfig } from "@playwright/test";
// Port 3100 is the built site without accounts. Port 3101 has accounts, answered by a stand-in for Supabase.
const none = { BUILD_FOLDER: ".next-test", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" };
export default defineConfig({
  testDir: "e2e", timeout: 120_000, workers: 1, outputDir: "test-results",
  use: { baseURL: "http://localhost:3100", channel: "chrome", screenshot: "only-on-failure" },
  webServer: [
    { command: "npx next build && npx next start -p 3100", env: none, url: "http://localhost:3100", reuseExistingServer: false, timeout: 180_000 },
    { command: "npx next dev -p 3101", env: { BUILD_FOLDER: ".next-test-accounts", NEXT_PUBLIC_SUPABASE_URL: "http://standin.test", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test" }, url: "http://localhost:3101", reuseExistingServer: false, timeout: 120_000 },
  ],
});
