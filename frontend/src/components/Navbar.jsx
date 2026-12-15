import { Menu, Plus } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const getPageTitle = (pathname) => {
  if (pathname === '/') return 'Dashboard'
  if (pathname === '/tickets') return 'All tickets'
  if (pathname === '/tickets/new') return 'Create ticket'
  return 'Ticket details'
}

function Navbar({ onMenuClick }) {
  const { pathname } = useLocation()

  return (
    <header className="topbar">
      <div className="topbar-title-group">
        <button className="icon-button mobile-menu-button" type="button" aria-label="Open navigation" onClick={onMenuClick}>
          <Menu size={21} />
        </button>
        <span className="topbar-context">Support workspace</span>
        <span className="topbar-divider">/</span>
        <h1 className="topbar-title">{getPageTitle(pathname)}</h1>
      </div>
      <div className="topbar-actions">
        <Link className="button button-primary button-small" to="/tickets/new">
          <Plus size={16} aria-hidden="true" />
          <span>New ticket</span>
        </Link>
        <div className="user-avatar" aria-label="Support team">ST</div>
      </div>
    </header>
  )
}

export default Navbar