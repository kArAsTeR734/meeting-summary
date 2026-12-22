import { isApiErrorCode } from '../shared/api/errorCodes'
import { summarizePath } from '../shared/api/summarizePath'
import { isMeetingSummary } from '../shared/summary/utils/isMeetingSummary'
import { isRecord } from '../shared/utils/isRecord'
import type { ExchangeOutcome } from '../types/chat'

type SummaryOutcome = Exclude<ExchangeOutcome, { status: 'processing' }>

export async function summarizeTranscript(transcript: string): Promise<SummaryOutcome> {
  try {
    const response = await fetch(summarizePath, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
    })

    // Vercel can reject an oversized request before the function runs.
    if (response.status === 413) return { status: 'failed', code: 'too_large' }
    if (response.status === 504) return { status: 'failed', code: 'timeout' }

    const body: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      const code = isRecord(body) && isApiErrorCode(body.error) ? body.error : 'unavailable'
      return { status: 'failed', code }
    }

    return isMeetingSummary(body)
      ? { status: 'completed', result: body }
      : { status: 'failed', code: 'invalid_result' }
  } catch {
    return { status: 'failed', code: 'unavailable' }
  }
}
