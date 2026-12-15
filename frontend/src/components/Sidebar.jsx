import { Headset, LayoutDashboard, Plus, Ticket } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'All tickets', to: '/tickets', icon: Ticket },
]

function Sidebar({ isOpen, onNavigate }) {
  return (
    <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
      <NavLink className="sidebar-brand" to="/" onClick={onNavigate}>
        <span className="brand-symbol"><Headset size={20} strokeWidth={2.2} /></span>
        <span className="brand-copy"><strong>SupportDesk</strong><small>Support operations</small></span>
      </NavLink>

      <div className="sidebar-section-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
          >
            <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <NavLink className="sidebar-create" to="/tickets/new" onClick={onNavigate}>
        <Plus size={17} aria-hidden="true" />
        <span>Create ticket</span>
      </NavLink>

      <div className="sidebar-footer">
        <span className="sidebar-footer-mark">SD</span>
        <span><strong>Support team</strong><small>Ticket workspace</small></span>
      </div>
    </aside>
  )
}

export default Sidebar