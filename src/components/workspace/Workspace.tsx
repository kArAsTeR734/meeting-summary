import { ChatPanel } from '../chat/chat-panel/ChatPanel'
import { WorkspaceFooter } from './workspace-footer/WorkspaceFooter'
import { WorkspaceIntro } from './workspace-intro/WorkspaceIntro'
import './Workspace.css'

export function Workspace() {
  return (
    <main className="workspace" id="workspace" tabIndex={-1}>
      <WorkspaceIntro />
      <ChatPanel />
      <WorkspaceFooter />
    </main>
  )
}
