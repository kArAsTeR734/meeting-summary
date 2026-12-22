import { respondWithSummary } from './fixtures/createSimpleClawStub'
import { expect, test } from './fixtures/meetingSummaryTest'
import { submitTranscript } from './helpers/transcriptForm'

test('дата, неизвестная точная дата и отсутствие срока отображаются отдельно на телефоне', async ({ page, simpleClaw }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  simpleClaw.replies.push((response) => respondWithSummary(response, {
    summary: 'Команда распределила поручения. Показ состоится в пятницу.',
    tasks: [
      { title: 'Проверить формулу', assignee: 'Аня', deadline: { kind: 'date', date: '2026-12-24' } },
      { title: 'Сверить список к концу спринта', assignee: 'Оля', deadline: { kind: 'unknown' } },
      { title: 'Подготовить карточки', assignee: 'Максим', deadline: { kind: 'none' } },
    ],
  }))

  await page.goto('/')
  await submitTranscript(page, `Дата встречи: 22.12.2026\n${'ДлиннаяСтрока'.repeat(160)}`)
  await expect(page.getByRole('heading', { name: 'Резюме встречи' })).toBeInViewport()
  await expect(page.getByText('24.12.2026')).toBeVisible()
  await expect(page.getByText('Точная дата не указана')).toBeVisible()
  await expect(page.getByText('Максим — Подготовить карточки').locator('..')).not.toContainText('Срок')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  const history = page.getByRole('region', { name: 'История чата' })
  expect(await history.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    await history.evaluate((element) => element.clientWidth),
  )
})
