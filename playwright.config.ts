import { defineConfig, devices } from "@playwright/test";

/**
 * Pengujian di browser sungguhan. Backend dan login diganti `e2e/backend-tiruan.ts`, jadi tidak perlu kunci API.
 * Website harus dibangun dulu dengan alamat backend tiruan: `npm run build:e2e`, lalu `npm run e2e`.
 */
const PORT = 3210;
// memakai browser yang sudah terpasang, bila unduhan browser dari Playwright tidak diinginkan
const executablePath = process.env.E2E_CHROMIUM || undefined;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/persiapan.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, locale: "id-ID", timezoneId: "Asia/Jakarta", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], launchOptions: { executablePath } } },
    { name: "ponsel", use: { ...devices["Pixel 7"], launchOptions: { executablePath } } },
    // mesin Safari hanya di CI, karena browsernya perlu diunduh
    ...(process.env.CI ? [{ name: "safari", use: { ...devices["iPhone 14"] } }] : []),
  ],
  webServer: { command: `npx next start -p ${PORT}`, url: `http://localhost:${PORT}/robots.txt`, reuseExistingServer: !process.env.CI },
});
