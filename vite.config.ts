import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { meetingSummaryApi } from './server/vite-api.ts'

export default defineConfig(({ command, mode }) => {
  if (command === 'build') return { plugins: [react()] }

  const env = loadEnv(mode, process.cwd(), 'SIMPLECLAW_')
  // Playwright substitutes only the outbound HTTP call, through the local server.
  const testProviderUrl = process.env.MEETING_SUMMARY_TEST_PROVIDER_URL
  return {
    plugins: [
      react(),
      meetingSummaryApi(testProviderUrl
        ? { apiKey: 'playwright-fixture', url: testProviderUrl, timeoutMs: 1800 }
        : { apiKey: env.SIMPLECLAW_API_KEY }),
    ],
  }
})
