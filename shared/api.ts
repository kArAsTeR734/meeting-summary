export const summarizePath = '/api/summarize'

export const apiErrorMessages = {
  invalid_input: 'Вставьте текст встречи',
  invalid_request: 'Не удалось прочитать запрос. Отправьте расшифровку ещё раз.',
  method_not_allowed: 'Не удалось отправить расшифровку. Обновите страницу и попробуйте ещё раз.',
  too_large: 'Расшифровка слишком длинная для обработки за один раз. Сократите текст или отправьте его по частям.',
  unavailable: 'Обработка временно недоступна. Попробуйте ещё раз чуть позже.',
  timeout: 'Подготовка итогов заняла слишком много времени. Попробуйте ещё раз.',
  invalid_result: 'Не удалось получить итоги встречи. Попробуйте обработать расшифровку ещё раз.',
} as const

export type ApiErrorCode = keyof typeof apiErrorMessages

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
  return typeof value === 'string' && Object.hasOwn(apiErrorMessages, value)
}
