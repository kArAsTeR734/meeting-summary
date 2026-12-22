import { summarizePath } from '../shared/api/summarizePath'
import { expect, test } from './fixtures/meetingSummaryTest'

test('сервер отклоняет невалидные HTTP-запросы до обращения к SimpleClaw', async ({ request, simpleClaw }) => {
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
    expect(invalid.status()).toBe(400)
    expect(await invalid.json()).toEqual({ error: 'invalid_input' })
  }
  expect(simpleClaw.calls).toEqual([])
})
