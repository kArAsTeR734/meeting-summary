import type { ApiErrorCode } from '../shared/api/errorCodes'
import type { MeetingSummary } from '../shared/summary/types'

export type ExchangeOutcome =
  | { status: 'processing' }
  | { status: 'completed'; result: MeetingSummary }
  | { status: 'failed'; code: ApiErrorCode }

export type Exchange = {
  id: number
  transcript: string
  outcome: ExchangeOutcome
}
