import type { ApiErrorCode } from '../src/shared/api/errorCodes.js'
import { isRecord } from '../src/shared/utils/isRecord.js'
import { summarizeWithSimpleClaw, SummaryProviderError } from './simpleclaw.js'
import type { SimpleClawConfig } from './simpleclaw.js'

const errorStatus: Record<ApiErrorCode, number> = {
  invalid_input: 400,
  invalid_request: 400,
  method_not_allowed: 405,
  too_large: 413,
  unavailable: 503,
  timeout: 504,
  invalid_result: 502,
}

export function apiError(code: ApiErrorCode): Response {
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  if (code === 'method_not_allowed') headers.set('Allow', 'POST')
  return Response.json({ error: code }, { status: errorStatus[code], headers })
}

export async function handleSummarize(request: Request, config: SimpleClawConfig): Promise<Response> {
  if (request.method !== 'POST') return apiError('method_not_allowed')

  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase()
  if (contentType !== 'application/json') return apiError('invalid_request')

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError('invalid_request')
  }

  if (!isRecord(body) || typeof body.transcript !== 'string' || !body.transcript.trim()) {
    return apiError('invalid_input')
  }

  try {
    const result = await summarizeWithSimpleClaw(body.transcript.trim(), config)
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return apiError(error instanceof SummaryProviderError ? error.code : 'unavailable')
  }
}
