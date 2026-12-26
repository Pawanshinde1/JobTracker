import { useState } from 'react'
import {
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CirclePlus,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: ChartNoAxesCombined, end: true },
  { to: '/jobs', label: 'Applications', icon: BriefcaseBusiness },
]

export default function AppShell() {
  const { user, logout } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const signOut = () => {
    logout()
    notify('You have been logged out.')
    navigate('/login', { replace: true })
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="app-layout">
      {menuOpen && <button className="sidebar-scrim" onClick={closeMenu} aria-label="Close navigation" />}
      <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}>
        <NavLink className="brand" to="/dashboard" onClick={closeMenu}>
          <span className="brand-mark"><BriefcaseBusiness size={20} strokeWidth={2.4} /></span>
          <span>track<span className="brand-accent">wise</span></span>
        </NavLink>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={closeMenu}
              className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <NavLink className="sidebar-add" to="/jobs/new" onClick={closeMenu}>
          <CirclePlus size={18} />
          <span>Add application</span>
        </NavLink>

        <div className="sidebar-bottom">
          <div className="profile-row">
            <div className="avatar" aria-hidden="true">{user?.name?.charAt(0)?.toUpperCase() || 'J'}</div>
            <div className="profile-copy">
              <strong>{user?.name || 'Job tracker'}</strong>
              <span>{user?.email || 'Your workspace'}</span>
            </div>
          </div>
          <button className="logout-button" type="button" onClick={signOut}>
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <button className="mobile-menu-button" type="button" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
            <Menu size={21} />
          </button>
          <div className="topbar-title">Job search workspace</div>
          <div className="topbar-end">
            <span className="status-dot" />
            <span>Personal workspace</span>
          </div>
          {menuOpen && <button className="mobile-close-button" type="button" onClick={closeMenu} aria-label="Close navigation"><X size={20} /></button>}
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  )
}
