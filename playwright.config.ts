import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './src/tests',
  // The dev server points to one SimpleClaw stub port.
  workers: 1,
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: baseURL,
    env: { MEETING_SUMMARY_TEST_PROVIDER_URL: 'http://127.0.0.1:4174/v1/chat/completions' },
  },
})
