import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navs = {
  chef: [
    { to: '/chef',          icon: '🏠', label: 'Home' },
    { to: '/chef/add',      icon: '➕', label: 'Add Dish' },
    { to: '/chef/listings', icon: '📋', label: 'Listings' },
  ],
  resident: [
    { to: '/resident',        icon: '🍽️', label: 'Feed' },
    { to: '/resident/orders', icon: '📦', label: 'My Orders' },
  ],
  rider: [
    { to: '/rider',         icon: '🛵', label: 'Deliveries' },
    { to: '/rider/history', icon: '📋', label: 'History' },
  ],
}

const roleColors = { chef: '#C84B31', resident: '#1E4D8C', rider: '#2D6A4F' }

export default function NavBar() {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()
  if (!profile) return null

  const links = navs[profile.role] || []

  async function handleLogout() {
    await logout()
    navigate('/auth', { replace: true })
  }

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">🍱 HomeChef</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text2)', background: 'var(--surface2)', padding: '4px 10px', borderRadius: 20, border: '1px solid var(--border)' }}>
            {profile.name} · <span style={{ color: roleColors[profile.role], fontWeight: 500 }}>{profile.role}</span>
          </span>
          <button className="btn-ghost" style={{ fontSize: 18, padding: '4px 8px' }} onClick={handleLogout} title="Logout">⏏</button>
        </div>
      </div>

      <nav className="bottomnav">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end className={({ isActive }) => isActive ? 'active' : ''}>
            <span style={{ fontSize: 20 }}>{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}
