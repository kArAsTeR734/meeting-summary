import './WorkspaceFooter.css'

export function WorkspaceFooter() {
  return (
    <footer className="workspace-footer">
      <span className="info-symbol" aria-hidden="true">i</span>
      <p>Расшифровка передаётся SimpleClaw для обработки. История сбрасывается при обновлении страницы.</p>
    </footer>
  )
}
