import type { MeetingSummary } from '../shared/summary/types'
import { respondJson, respondWithSummary } from './fixtures/createSimpleClawStub'
import { expect, test } from './fixtures/meetingSummaryTest'
import { submitTranscript, transcriptField } from './helpers/transcriptForm'

const transcript = 'Аня: Я проверю формулу.'
const result: MeetingSummary = {
  summary: 'Аня взяла на себя проверку формулы.',
  tasks: [{ title: 'Проверить формулу', assignee: 'Аня', deadline: { kind: 'none' } }],
}

const failures = [
  {
    name: 'ошибка провайдера',
    message: 'Обработка временно недоступна.',
    response: { status: 503, body: { error: 'internal trace' } },
  },
  {
    name: 'таймаут',
    message: 'Подготовка итогов заняла слишком много времени.',
    response: null,
  },
  {
    name: 'ответ вне контракта',
    message: 'Не удалось получить итоги встречи.',
    response: {
      status: 200,
      body: { choices: [{ message: { content: JSON.stringify({
        summary: 'Итог',
        tasks: [{ title: 'Проверить', assignee: 'Аня', deadline: { kind: 'date', date: '2026-02-31' } }],
      }) } }] },
    },
  },
  {
    name: 'превышение контекста',
    message: 'Расшифровка слишком длинная для обработки за один раз.',
    response: { status: 400, body: { error: { code: 'context_length_exceeded', message: 'upstream details' } } },
  },
]

for (const failure of failures) {
  test(`${failure.name}: повтор обновляет то же сообщение`, async ({ page, simpleClaw }) => {
    simpleClaw.replies.push((response) => {
      if (failure.response) respondJson(response, failure.response.status, failure.response.body)
    })
    simpleClaw.replies.push((response) => respondWithSummary(response, result))
    await page.goto('/')
    await submitTranscript(page, transcript)
    await expect(page.getByRole('alert')).toContainText(failure.message)
    await expect(transcriptField(page)).toHaveValue(transcript)
    await expect(page.getByText('internal trace')).toHaveCount(0)
    if (failure.name === 'превышение контекста') {
      await page.getByRole('button', { name: 'Редактировать текст' }).click()
      await expect(transcriptField(page)).toBeFocused()
    }
    await page.getByRole('button', { name: 'Повторить обработку' }).press('Enter')
    await expect(page.getByRole('region', { name: 'История чата' })).toBeFocused()
    await expect(page.getByText(result.summary)).toBeVisible()
    await expect(page.getByRole('article', { name: 'Обработка встречи' })).toHaveCount(1)
    expect(simpleClaw.calls).toHaveLength(2)
    expect(simpleClaw.calls[0]).toEqual(simpleClaw.calls[1])
  })
}
