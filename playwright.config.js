import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './test',
  testMatch: '**/*.spec.js',
  workers: 1,
  timeout: 90000,
  expect: { timeout: 6500 },
  use: {
    actionTimeout: 5000,
    baseURL: 'http://127.0.0.1:5181',
    viewport: { width: 1360, height: 920 },
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5181 --strictPort',
    url: 'http://127.0.0.1:5181',
    reuseExistingServer: false,
    timeout: 60000,
  },
})
