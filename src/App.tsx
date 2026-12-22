import { AppHeader } from './components/AppHeader'
import { ChatHistory } from './components/ChatHistory'
import { TranscriptComposer } from './components/TranscriptComposer'
import { useMeetingChat } from './hooks/useMeetingChat'
import { useTranscriptComposer } from './hooks/useTranscriptComposer'

export function App() {
  const { exchanges, lastRequestedExchange, isProcessing, submit, retry } = useMeetingChat()
  const composer = useTranscriptComposer(submit, retry)

  return (
    <>
      <AppHeader />
      <main className="workspace" id="workspace" tabIndex={-1}>
        <div className="workspace-intro">
          <h1>Итоги встречи</h1>
          <p>Вставьте расшифровку, чтобы получить краткое резюме и задачи с ответственными и сроками.</p>
        </div>

        <section className="chat-panel" aria-labelledby="chat-title">
          <div className="chat-panel-heading">
            <span className="chat-symbol" aria-hidden="true" />
            <h2 id="chat-title">Чат</h2>
          </div>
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

        <footer className="workspace-footer">
          <span className="info-symbol" aria-hidden="true">i</span>
          <p>Расшифровка передаётся SimpleClaw для обработки. История сбрасывается при обновлении страницы.</p>
        </footer>
      </main>
    </>
  )
}
