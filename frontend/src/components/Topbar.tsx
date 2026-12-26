
import { Search, Bell, ChevronDown } from 'lucide-react'

function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h1>Overview</h1>
        <p>Your intelligent material discovery workspace</p>
      </div>

      <div className="topbar-actions">
        <button className="topbar-search" aria-label="Search">
          <Search size={18} />
          <span>Search materials...</span>
          <kbd>⌘ K</kbd>
        </button>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <button className="profile-button">
          <div className="avatar">C</div>
          <span>Researcher</span>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  )
}

export default Topbar
