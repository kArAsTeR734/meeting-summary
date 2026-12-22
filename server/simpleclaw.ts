import type { MeetingSummary } from '../src/shared/summary/types.js'
import { isMeetingSummary } from '../src/shared/summary/utils/isMeetingSummary.js'
import { isRecord } from '../src/shared/utils/isRecord.js'
import { summaryPrompt } from './summary-prompt.js'

const completionsUrl = 'https://simple-claw.ru/v1/chat/completions'
const model = 'gpt-6.1-terra'
const defaultTimeoutMs = 50_000

type ProviderFailure = 'too_large' | 'unavailable' | 'timeout' | 'invalid_result'

export class SummaryProviderError extends Error {
  readonly code: ProviderFailure

  constructor(code: ProviderFailure) {
    super(code)
    this.code = code
  }
}

export type SimpleClawConfig = {
  apiKey: string | undefined
  url?: string
  timeoutMs?: number
}

async function getProviderFailure(response: Response): Promise<ProviderFailure> {
  if (response.status === 413) return 'too_large'
  if (response.status === 408 || response.status === 504) return 'timeout'
  if (response.status !== 400 && response.status !== 422) return 'unavailable'

  const body: unknown = await response.json().catch(() => null)
  if (isRecord(body) && isRecord(body.error)) {
    const { code, message } = body.error
    const contextErrors = ['context_length_exceeded', 'input_too_large', 'request_too_large']
    if (typeof code === 'string' && contextErrors.includes(code)) return 'too_large'
    if (typeof message === 'string' &&
        /maximum context length|context (?:length|window).{0,30}exceed|input.{0,30}too (?:long|large)/i.test(message)) {
      return 'too_large'
    }
  }

  return 'unavailable'
}

function readModelResult(body: unknown): MeetingSummary {
  if (!isRecord(body) || !Array.isArray(body.choices)) {
    throw new SummaryProviderError('invalid_result')
  }

  const choice: unknown = body.choices[0]
  if (!isRecord(choice) || !isRecord(choice.message) ||
      typeof choice.message.content !== 'string' ||
      choice.finish_reason === 'length' || choice.finish_reason === 'content_filter') {
    throw new SummaryProviderError('invalid_result')
  }

  let result: unknown
  try {
    result = JSON.parse(choice.message.content)
  } catch {
    throw new SummaryProviderError('invalid_result')
  }
  if (!isMeetingSummary(result)) throw new SummaryProviderError('invalid_result')

  // Only the application's contract crosses back into the browser.
  return {
    summary: result.summary.trim(),
    tasks: result.tasks.map(({ title, assignee, deadline }) => ({
      title: title.trim(),
      assignee: assignee.trim(),
      deadline: deadline.kind === 'date'
        ? { kind: 'date', date: deadline.date }
        : { kind: deadline.kind },
    })),
  }
}

export async function summarizeWithSimpleClaw(
  transcript: string,
  { apiKey, url = completionsUrl, timeoutMs = defaultTimeoutMs }: SimpleClawConfig,
): Promise<MeetingSummary> {
  if (!apiKey?.trim()) throw new SummaryProviderError('unavailable')

  const timeout = AbortSignal.timeout(timeoutMs)
  try {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: timeout,
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: summaryPrompt },
          { role: 'user', content: transcript },
        ],
        max_completion_tokens: 8000,
        stream: false,
      }),
    })

    if (!response.ok) throw new SummaryProviderError(await getProviderFailure(response))
    const body: unknown = await response.json().catch(() => null)
    if (timeout.aborted) throw new SummaryProviderError('timeout')
    return readModelResult(body)
  } catch (error) {
    if (timeout.aborted) throw new SummaryProviderError('timeout')
    if (error instanceof SummaryProviderError) throw error
    throw new SummaryProviderError('unavailable')
  }
}
