
import {
  Atom,
  LayoutDashboard,
  Search,
  Layers,
  GitCompareArrows,
  Database,
  Settings,
  ShieldAlert,
} from 'lucide-react'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Discover', icon: Search },
  { name: 'Materials', icon: Layers },
  { name: 'Compare', icon: GitCompareArrows },
  { name: 'Dataset', icon: Database },
  { name: 'Risk Analysis', icon: ShieldAlert },
]

type SidebarProps = {
  activePage: string
  onNavigate: (page: string) => void
}

function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Atom size={25} />
        </div>
        <div>
          <h2>PROJECT GENOME</h2>
          <span>Material Intelligence</span>
        </div>
      </div>

      <div className="nav-section">
        <p className="nav-label">WORKSPACE</p>

        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </div>

      <div className="sidebar-bottom">
        <button className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="dataset-status">
          <div className="status-dot" />
          <div>
            <strong>OBELiX Dataset</strong>
            <span>599 records available</span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
