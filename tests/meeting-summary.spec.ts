import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { summarizePath } from '../shared/api'
import type { MeetingSummary } from '../shared/summary'
import { exampleTranscript } from '../src/data/exampleTranscript'
import { completion, createProviderFixture, respondJson } from './provider-fixture'

const provider = createProviderFixture()
const exampleResult: MeetingSummary = {
  summary: 'Команда договорилась выпустить первую версию в пятницу.',
  tasks: [
    { title: 'Подготовить макет главной страницы', assignee: 'Аня', deadline: { kind: 'none' } },
    { title: 'Проверить форму регистрации', assignee: 'Борис', deadline: { kind: 'none' } },
  ],
}

function transcriptField(page: Page) {
  return page.getByRole('textbox', { name: 'Расшифровка встречи' })
}

async function submitTranscript(page: Page, transcript: string) {
  await transcriptField(page).fill(transcript)
  await page.getByRole('button', { name: 'Отправить' }).click()
}

test.beforeAll(() => provider.start())
test.afterAll(() => provider.stop())
test.beforeEach(() => provider.reset())

test('пустой ввод остаётся на клиенте, невалидные HTTP-запросы отклоняет сервер', async ({ page, request }) => {
  const browserRequests: string[] = []
  page.on('request', (entry) => {
    if (new URL(entry.url()).pathname === summarizePath) browserRequests.push(entry.method())
  })
  await page.goto('/')
  const submit = page.getByRole('button', { name: 'Отправить' })
  await submit.click()
  await expect(page.getByText('Вставьте текст встречи')).toBeVisible()
  await expect(transcriptField(page)).toBeFocused()

  await transcriptField(page).fill(' \n\t  ')
  await submit.click()
  await expect(page.getByText('Вставьте текст встречи')).toBeVisible()
  expect(browserRequests).toEqual([])

  const method = await request.get(summarizePath)
  expect(method.status()).toBe(405)
  expect(method.headers().allow).toBe('POST')
  const malformed = await request.post(summarizePath, {
    headers: { 'Content-Type': 'application/json' },
    data: Buffer.from('{ broken'),
  })
  expect(malformed.status()).toBe(400)
  expect(await malformed.json()).toEqual({ error: 'invalid_request' })
  for (const data of [{ transcript: '  \n' }, { transcript: 5 }, {}]) {
    const invalid = await request.post(summarizePath, { data })
    expect(await invalid.json()).toEqual({ error: 'invalid_input' })
  }
  expect(provider.calls).toEqual([])
})

test('пример, загрузка, защита от дубля, независимая вторая встреча и сброс истории', async ({ page }) => {
  let release: () => void = () => {}
  const hold = new Promise<void>((resolve) => { release = resolve })
  provider.replies.push(async (response) => {
    await hold
    completion(response, exampleResult)
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Вставить пример' }).click()
  await expect(transcriptField(page)).toHaveValue(exampleTranscript)
  expect(provider.calls).toHaveLength(0)

  try {
    await page.getByRole('button', { name: 'Отправить' }).click()
    await expect(page.getByText('Готовим итоги…')).toBeVisible()
    await expect(page.getByRole('status')).toHaveText('Расшифровка отправлена. Готовим резюме и задачи.')
    await expect(page.getByRole('button', { name: 'Обработка…' })).toBeDisabled()
    await expect(page.getByText('Вы · Расшифровка')).toBeVisible()
    await transcriptField(page).evaluate((field) => {
      field.closest('form')?.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }))
    })
    await expect.poll(() => provider.calls.length).toBe(1)
  } finally {
    release()
  }

  await expect(page.getByText(exampleResult.summary)).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Итоги встречи готовы.')
  await expect(page.getByText('Аня — Подготовить макет главной страницы')).toBeVisible()
  await expect(page.getByText('Борис — Проверить форму регистрации')).toBeVisible()
  await expect(page.getByText(/Срок ·|Точная дата/)).toHaveCount(0)
  await expect(transcriptField(page)).toHaveValue('')

  const second = 'Решили собрать обратную связь. Ответственного не назначили.'
  provider.replies.push((response) => completion(response, { summary: second, tasks: [] }))
  const request = page.waitForRequest((entry) => entry.url().endsWith(summarizePath))
  await submitTranscript(page, second)
  expect((await request).postDataJSON()).toEqual({ transcript: second })
  await expect(page.getByText('Задач с назначенными ответственными нет')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Резюме встречи' })).toHaveCount(2)
  expect(provider.calls).toHaveLength(2)
  expect(provider.calls[1]).toMatchObject({
    model: 'gpt-6.1-terra',
    messages: [
      { role: 'system', content: expect.any(String) },
      { role: 'user', content: second },
    ],
  })
  await page.reload()
  await expect(page.getByText('Здесь появятся итоги')).toBeVisible()
})

test('дата, неизвестная точная дата и отсутствие срока отображаются отдельно на телефоне', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  provider.replies.push((response) => completion(response, {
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

const failures = [
  { name: 'ошибка провайдера', message: 'Обработка временно недоступна.', status: 503, body: { error: 'internal trace' } },
  { name: 'таймаут', message: 'Подготовка итогов заняла слишком много времени.', status: 0, body: null },
  {
    name: 'ответ вне контракта',
    message: 'Не удалось получить итоги встречи.',
    status: 200,
    body: { choices: [{ message: { content: '{"summary":"Итог","tasks":[{"title":"Проверить","assignee":"Аня","deadline":{"kind":"date","date":"2026-02-31"}}]}' } }] },
  },
  {
    name: 'превышение контекста',
    message: 'Расшифровка слишком длинная для обработки за один раз.',
    status: 400,
    body: { error: { code: 'context_length_exceeded', message: 'upstream details' } },
  },
]

for (const failure of failures) {
  test(`${failure.name}: повтор обновляет то же сообщение`, async ({ page }) => {
    provider.replies.push((response) => {
      if (failure.status) respondJson(response, failure.status, failure.body)
    })
    provider.replies.push((response) => completion(response, exampleResult))
    await page.goto('/')
    await submitTranscript(page, exampleTranscript)
    await expect(page.getByRole('alert')).toContainText(failure.message)
    await expect(transcriptField(page)).toHaveValue(exampleTranscript)
    await expect(page.getByText('internal trace')).toHaveCount(0)
    if (failure.name === 'превышение контекста') {
      await page.getByRole('button', { name: 'Редактировать текст' }).click()
      await expect(transcriptField(page)).toBeFocused()
    }
    await page.getByRole('button', { name: 'Повторить обработку' }).press('Enter')
    await expect(page.getByRole('region', { name: 'История чата' })).toBeFocused()
    await expect(page.getByText(exampleResult.summary)).toBeVisible()
    await expect(page.getByRole('article', { name: 'Обработка встречи' })).toHaveCount(1)
    expect(provider.calls).toHaveLength(2)
    expect(provider.calls[0]).toEqual(provider.calls[1])
  })
}
