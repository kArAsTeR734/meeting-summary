import { useChatScroll } from '../../../hooks/useChatScroll'
import type { Exchange } from '../../../types/chat'
import { EmptyChat } from '../empty-chat/EmptyChat'
import { MeetingExchange } from '../meeting-exchange/MeetingExchange'
import './ChatHistory.css'

type ChatHistoryProps = {
  exchanges: Exchange[]
  lastRequestedExchange: Exchange | undefined
  isProcessing: boolean
  onRetry: (exchange: Exchange) => void
  onEdit: (transcript: string) => void
}

export function ChatHistory({ exchanges, lastRequestedExchange, isProcessing, onRetry, onEdit }: ChatHistoryProps) {
  const { historyRef, responseRef } = useChatScroll(lastRequestedExchange)

  if (!exchanges.length) return <EmptyChat />

  function retryFromHistory(exchange: Exchange) {
    historyRef.current?.focus({ preventScroll: true })
    onRetry(exchange)
  }

  return (
    <div
      className="chat-history"
      ref={historyRef}
      role="region"
      aria-label="История чата"
      tabIndex={0}
    >
      <ol className="chat-exchanges">
        {exchanges.map((exchange) => (
          <li key={exchange.id}>
            <MeetingExchange
              exchange={exchange}
              isProcessing={isProcessing}
              responseRef={exchange.id === lastRequestedExchange?.id ? responseRef : undefined}
              onRetry={retryFromHistory}
              onEdit={onEdit}
            />
          </li>
        ))}
      </ol>
    </div>
  )
}
