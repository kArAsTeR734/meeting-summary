import type { Ref } from 'react'
import { apiErrorMessages } from '../../../shared/api/errorCodes'
import { Button } from '../../../shared/ui/button/Button'
import { Spinner } from '../../../shared/ui/spinner/Spinner'
import type { Exchange } from '../../../types/chat'
import { SummaryResult } from '../summary-result/SummaryResult'
import './MeetingExchange.css'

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
        <h2>Вы · Расшифровка</h2>
        <p>{transcript}</p>
      </section>

      <div className="assistant-message" ref={responseRef}>
        {outcome.status === 'processing' && (
          <div className="message-loading" aria-hidden="true">
            <Spinner />
            Готовим итоги…
          </div>
        )}

        {outcome.status === 'completed' && <SummaryResult result={outcome.result} />}

        {outcome.status === 'failed' && (
          <div className="message-error">
            <h2>Не удалось обработать встречу</h2>
            <p role="alert">{apiErrorMessages[outcome.code]}</p>
            <div className="message-actions">
              <Button variant="secondary" disabled={isProcessing} onClick={() => onRetry(exchange)}>
                Повторить обработку
              </Button>
              {outcome.code === 'too_large' && (
                <Button variant="quiet" onClick={() => onEdit(transcript)}>
                  Редактировать текст
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
