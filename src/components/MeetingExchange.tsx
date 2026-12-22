import type { Ref } from 'react'
import { apiErrorMessages } from '../../shared/api'
import type { Exchange } from '../types/chat'
import { SummaryResult } from './SummaryResult'

type MeetingExchangeProps = {
  exchange: Exchange
  isProcessing: boolean
  responseRef?: Ref<HTMLDivElement>
  onRetry: (exchange: Exchange) => void
  onEdit: (transcript: string) => void
}

export function MeetingExchange({ exchange, isProcessing, responseRef, onRetry, onEdit }: MeetingExchangeProps) {
  const { transcript, outcome } = exchange

  return (
    <article className="exchange" aria-label="Обработка встречи">
      <section className="transcript-message">
        <h3>Вы · Расшифровка</h3>
        <p>{transcript}</p>
      </section>

      <div className="assistant-message" ref={responseRef}>
        {outcome.status === 'processing' && (
          <div className="message-loading" aria-hidden="true">
            <span className="spinner" /> Готовим итоги…
          </div>
        )}

        {outcome.status === 'completed' && <SummaryResult result={outcome.result} />}

        {outcome.status === 'failed' && (
          <div className="message-error">
            <h3>Не удалось обработать встречу</h3>
            <p role="alert">{apiErrorMessages[outcome.code]}</p>
            <div className="message-actions">
              <button type="button" className="button button-secondary" disabled={isProcessing}
                onClick={() => onRetry(exchange)}>
                Повторить обработку
              </button>
              {outcome.code === 'too_large' && (
                <button type="button" className="button button-example" onClick={() => onEdit(transcript)}>
                  Редактировать текст
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
