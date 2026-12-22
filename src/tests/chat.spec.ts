import { summarizePath } from '../shared/api/summarizePath'
import type { MeetingSummary } from '../shared/summary/types'
import { respondWithSummary } from './fixtures/createSimpleClawStub'
import { expect, test } from './fixtures/meetingSummaryTest'
import { submitTranscript, transcriptField } from './helpers/transcriptForm'

const exampleResult: MeetingSummary = {
  summary: 'Команда договорилась выпустить первую версию в пятницу.',
  tasks: [
    { title: 'Подготовить макет главной страницы', assignee: 'Аня', deadline: { kind: 'none' } },
    { title: 'Проверить форму регистрации', assignee: 'Борис', deadline: { kind: 'none' } },
  ],
}

test('замена черновика примером требует подтверждения', async ({ page }) => {
  const draft = 'Аня: Проверила формулу.'
  await page.goto('/')
  const field = transcriptField(page)
  await field.fill(draft)
  const insertExample = page.getByRole('button', { name: 'Вставить пример' })

  page.once('dialog', (dialog) => dialog.dismiss())
  await insertExample.click()
  await expect(field).toHaveValue(draft)

  page.once('dialog', (dialog) => dialog.accept())
  await insertExample.click()
  await expect(field).toHaveValue(/Аня:.*макет/)
})

test('на узком экране начало короткого и длинного ответа остаётся в видимой области', async ({ page, simpleClaw }) => {
  await page.setViewportSize({ width: 320, height: 550 })
  await page.goto('/')

  for (const [index, result] of [
    { summary: 'Короткий итог.', tasks: [] },
    { ...exampleResult, summary: 'ДлиннаяСтрока'.repeat(200) },
  ].entries()) {
    simpleClaw.replies.push((response) => respondWithSummary(response, result))
    await submitTranscript(page, 'Длинная встреча\n'.repeat(250))
    const heading = page.getByRole('heading', { name: 'Резюме встречи' }).nth(index)
    await expect(heading).toBeInViewport({ ratio: 1 })
  }
})

test('пустая расшифровка остаётся на клиенте', async ({ page, simpleClaw }) => {
  const browserRequests: string[] = []
  page.on('request', (entry) => {
    if (new URL(entry.url()).pathname === summarizePath) browserRequests.push(entry.method())
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Чат', exact: true })).toHaveCount(0)
  await expect(page.locator('footer')).toHaveText('История сбрасывается при обновлении страницы.')
  const submit = page.getByRole('button', { name: 'Отправить' })
  await submit.click()
  await expect(page.getByText('Вставьте текст встречи')).toBeVisible()
  await expect(transcriptField(page)).toBeFocused()

  await transcriptField(page).fill(' \n\t  ')
  await submit.click()
  await expect(page.getByText('Вставьте текст встречи')).toBeVisible()
  expect(browserRequests).toEqual([])
  expect(simpleClaw.calls).toEqual([])
})

test('поле растёт вместе с расшифровкой до появления прокрутки', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 360, height: 800 }]) {
    await page.setViewportSize(viewport)
    await page.goto('/')
    const field = transcriptField(page)
    const size = () => field.evaluate(({ clientHeight, scrollHeight }) => ({ clientHeight, scrollHeight }))
    const initial = await size()

    await field.fill('Аня: Проверила форму.\n'.repeat(12))
    const expanded = await size()
    expect(expanded.clientHeight).toBeGreaterThan(initial.clientHeight + 120)
    expect(expanded.scrollHeight).toBeLessThanOrEqual(expanded.clientHeight + 1)

    await field.fill('Аня: Проверила форму.\n'.repeat(60))
    const overflow = await size()
    expect(overflow.clientHeight).toBeGreaterThan(expanded.clientHeight)
    expect(overflow.scrollHeight).toBeGreaterThan(overflow.clientHeight)

    await field.fill('')
    expect(await size()).toEqual(initial)
  }
})

test('пример, загрузка, защита от дубля, независимая вторая встреча и сброс истории', async ({ page, simpleClaw }) => {
  let releaseResponse = () => {}
  const holdResponse = new Promise<void>((resolve) => {
    releaseResponse = resolve
  })
  simpleClaw.replies.push(async (response) => {
    await holdResponse
    respondWithSummary(response, exampleResult)
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Вставить пример' }).click()
  await expect(transcriptField(page)).toHaveValue(/Аня:.*макет[\s\S]*Борис:.*форму/)
  const filledTranscript = await transcriptField(page).inputValue()
  const second = 'Решили собрать обратную связь. Ответственного не назначили.'
  const firstExchange = page.getByRole('article', { name: 'Обработка встречи' }).first()
  expect(simpleClaw.calls).toHaveLength(0)

  try {
    await page.getByRole('button', { name: 'Отправить' }).click()
    await expect(page.getByRole('status')).toHaveText('Расшифровка отправлена. Готовим резюме и задачи.')
    const processingButton = page.getByRole('button', { name: 'Обработка…' })
    await expect(processingButton).toBeDisabled()
    await expect(processingButton.locator('.spinner')).toBeVisible()
    const loadingMessage = firstExchange.getByText('Готовим итоги…')
    await expect(loadingMessage).toBeVisible()
    await expect(loadingMessage.locator('.spinner')).toBeVisible()
    await expect(transcriptField(page)).toHaveValue('')
    await expect(firstExchange.getByRole('heading', { name: 'Вы · Расшифровка' })).toBeVisible()
    await expect(firstExchange.getByText(filledTranscript, { exact: true })).toBeVisible()

    await transcriptField(page).fill(second)
    await transcriptField(page).evaluate((field) => {
      field.closest('form')?.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }))
    })
    await expect.poll(() => simpleClaw.calls.length).toBe(1)
  } finally {
    releaseResponse()
  }

  await expect(firstExchange.getByText(exampleResult.summary)).toBeVisible()
  await expect(page.getByText('Готовим итоги…')).toHaveCount(0)
  await expect(page.getByRole('status')).toHaveText('Итоги встречи готовы.')
  await expect(page.getByText('Аня — Подготовить макет главной страницы')).toBeVisible()
  await expect(page.getByText('Борис — Проверить форму регистрации')).toBeVisible()
  await expect(page.getByText(/Срок ·|Точная дата/)).toHaveCount(0)
  await expect(firstExchange.getByText(filledTranscript, { exact: true })).toBeVisible()
  await expect(transcriptField(page)).toHaveValue(second)
  expect(simpleClaw.calls[0]).toMatchObject({
    messages: [
      { role: 'system', content: expect.any(String) },
      { role: 'user', content: filledTranscript },
    ],
  })

  simpleClaw.replies.push((response) => respondWithSummary(response, { summary: second, tasks: [] }))
  const request = page.waitForRequest((entry) => entry.url().endsWith(summarizePath))
  await page.getByRole('button', { name: 'Отправить' }).click()
  expect((await request).postDataJSON()).toEqual({ transcript: second })
  await expect(page.getByText('Задач с назначенными ответственными нет')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Резюме встречи' })).toHaveCount(2)
  expect(simpleClaw.calls).toHaveLength(2)
  expect(simpleClaw.calls[1]).toMatchObject({
    model: 'gpt-6.1-terra',
    messages: [
      { role: 'system', content: expect.any(String) },
      { role: 'user', content: second },
    ],
  })
  await page.reload()
  await expect(page.getByText('Здесь появятся итоги')).toBeVisible()
})
