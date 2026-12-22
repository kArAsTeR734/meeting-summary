import type { FormEvent, RefObject } from 'react'

type TranscriptComposerProps = {
  isProcessing: boolean
  textareaRef: RefObject<HTMLTextAreaElement | null>
  validationMessage: string
  onChange: () => void
  onExample: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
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
          <button type="button" className="button button-example" onClick={onExample}>
            <span className="document-symbol" aria-hidden="true" />
            Вставить пример
          </button>
          <button type="submit" className="button button-send" disabled={isProcessing}>
            {isProcessing ? 'Обработка…' : 'Отправить'}
            {isProcessing
              ? <span className="spinner" aria-hidden="true" />
              : <span className="send-arrow" aria-hidden="true">↑</span>}
          </button>
        </div>
      </div>
      <p className="composer-error" id="transcript-error" aria-live="polite">{validationMessage}</p>
    </form>
  )
}
