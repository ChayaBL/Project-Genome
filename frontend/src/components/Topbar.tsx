
import { Search, Bell, ChevronDown } from 'lucide-react'
import { useState } from 'react'

function Topbar({
  onSearch,
  activePage,
}: {
  onSearch: (query: string) => void
  activePage: string
}) {
  const [query, setQuery] = useState('')

  const descriptions: Record<string, string> = {
    Overview: 'Your intelligent material discovery workspace',
    Discover: 'Find promising electrolyte candidates',
    Materials: 'Explore experimental material records',
    Compare: 'Compare material properties and performance',
    Dataset: 'Explore the OBELiX research dataset',
    'Risk Analysis': 'Evaluate material evidence and research gaps',
  }

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h1>{activePage}</h1>
        <p>{descriptions[activePage] || 'Material intelligence workspace'}</p>
      </div>

      <div className="topbar-actions">
        <form
          className="topbar-search"
          onSubmit={event => {
            event.preventDefault()
            if (query.trim()) onSearch(query.trim())
          }}
        >
          <Search size={18} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search materials..."
            aria-label="Search materials"
          />
          <button type="submit">Search</button>
        </form>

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
