import type { ApiErrorCode } from '../../shared/api'
import type { MeetingSummary } from '../../shared/summary'

export type ExchangeOutcome =
  | { status: 'processing' }
  | { status: 'completed'; result: MeetingSummary }
  | { status: 'failed'; code: ApiErrorCode }

export type Exchange = {
  id: number
  transcript: string
  outcome: ExchangeOutcome
}
