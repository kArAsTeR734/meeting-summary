import type { RefObject, SubmitEventHandler } from 'react'
import { Button } from '../../../shared/ui/button/Button'
import { Spinner } from '../../../shared/ui/spinner/Spinner'
import './TranscriptComposer.css'

type TranscriptComposerProps = {
  isProcessing: boolean
  textareaRef: RefObject<HTMLTextAreaElement | null>
  validationMessage: string
  onChange: () => void
  onExample: () => void
  onSubmit: SubmitEventHandler<HTMLFormElement>
}

export function TranscriptComposer({
  isProcessing,
  textareaRef,
  validationMessage,
  onChange,
  onExample,
  onSubmit,
}: TranscriptComposerProps) {
  return (
    <form className="composer" onSubmit={onSubmit}>
      <label className="composer-label" htmlFor="transcript">Расшифровка встречи</label>
      <div className="composer-input">
        <textarea
          ref={textareaRef}
          id="transcript"
          name="transcript"
          rows={4}
          autoComplete="off"
          placeholder="Например, «Аня, проверь форму до четверга»…"
          aria-invalid={Boolean(validationMessage)}
          aria-describedby={validationMessage ? 'transcript-error' : undefined}
          onChange={onChange}
        />
        <div className="composer-actions">
          <Button variant="quiet" onClick={onExample}>
            <span className="document-symbol" aria-hidden="true" />
            Вставить пример
          </Button>
          <Button type="submit" variant="primary" className="composer-send" disabled={isProcessing}>
            {isProcessing ? 'Обработка…' : 'Отправить'}
            {isProcessing
              ? <Spinner />
              : <span className="send-arrow" aria-hidden="true">↑</span>}
          </Button>
        </div>
      </div>
      <p className="composer-error" id="transcript-error" aria-live="polite">{validationMessage}</p>
    </form>
  )
}
