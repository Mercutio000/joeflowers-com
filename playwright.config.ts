import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  use: { baseURL: "http://127.0.0.1:4340", actionTimeout: 5_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4340",
    url: "http://127.0.0.1:4340",
    reuseExistingServer: true,
  },
});
