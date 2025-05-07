import { rmSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const port = 4310;
const data = ".next/e2e";
// Every run starts with an empty database
if (!process.env.TEST_WORKER_INDEX) rmSync(data, { recursive: true, force: true });

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  timeout: 60_000,
  // Slow laptops need longer than the usual five seconds
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    ...devices["Pixel 7"],
    // Windows already has Edge, so there is no browser to download
    channel: process.platform === "win32" ? "msedge" : undefined,
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    env: { DATABASE_URL: `file:${data}/${Date.now()}.db` },
  },
});
