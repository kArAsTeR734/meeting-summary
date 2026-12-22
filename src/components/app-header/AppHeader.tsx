import './AppHeader.css'

export function AppHeader() {
  return (
    <header className="app-header">
      <a className="skip-link" href="#workspace">К основному содержимому</a>
      <div className="app-header-inner">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="brand-name" translate="no">Meeting Summary</span>
      </div>
    </header>
  )
}
