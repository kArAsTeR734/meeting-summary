import { useMeetingChat } from '../../../hooks/useMeetingChat'
import { useTranscriptComposer } from '../../../hooks/useTranscriptComposer'
import { ChatHistory } from '../chat-history/ChatHistory'
import { TranscriptComposer } from '../transcript-composer/TranscriptComposer'
import './ChatPanel.css'

export function ChatPanel() {
  const { exchanges, lastRequestedExchange, isProcessing, submit, retry } = useMeetingChat()
  const composer = useTranscriptComposer({ isProcessing, submit, retry })

  return (
    <section className="chat-panel" aria-label="Обработка расшифровок">
      <ChatHistory
        exchanges={exchanges}
        lastRequestedExchange={lastRequestedExchange}
        isProcessing={isProcessing}
        onRetry={composer.retryExchange}
        onEdit={composer.fillTranscript}
      />
      <TranscriptComposer isProcessing={isProcessing} {...composer.controls} />
      <p role="status" className="visually-hidden">
        {isProcessing && 'Расшифровка отправлена. Готовим резюме и задачи.'}
        {lastRequestedExchange?.outcome.status === 'completed' && 'Итоги встречи готовы.'}
      </p>
    </section>
  )
}
