import './EmptyChat.css'

export function EmptyChat() {
  return (
    <div className="empty-chat">
      <div className="empty-illustration" aria-hidden="true">
        <span className="illustration-sheet illustration-sheet-back" />
        <span className="illustration-sheet illustration-sheet-front"><i /><i /><i /></span>
        <span className="illustration-check">✓</span>
        <span className="illustration-spark">✦</span>
      </div>
      <h3>Здесь появятся итоги</h3>
      <p>После обработки резюме и задачи появятся под расшифровкой.</p>
    </div>
  )
}
