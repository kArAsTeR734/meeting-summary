import type { Page } from '@playwright/test'

export function transcriptField(page: Page) {
  return page.getByRole('textbox', { name: 'Расшифровка встречи' })
}

export async function submitTranscript(page: Page, transcript: string) {
  await transcriptField(page).fill(transcript)
  await page.getByRole('button', { name: 'Отправить' }).click()
}
