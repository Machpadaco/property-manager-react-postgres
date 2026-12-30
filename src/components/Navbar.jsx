import { Link, useNavigate } from 'react-router-dom'
import { Building2, LayoutDashboard, Users, Wallet, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <Building2 size={24} /> Property Manager
      </Link>

      {user && (
        <nav className="nav-links">
          <Link to="/"><LayoutDashboard size={18} /> Dashboard</Link>
          <Link to="/properties"><Building2 size={18} /> Properties</Link>
          <Link to="/tenants"><Users size={18} /> Tenants</Link>
          <Link to="/payments"><Wallet size={18} /> Payments</Link>
          <span className="user-name">{user.name}</span>
          <button onClick={handleLogout} className="btn btn-light">
            <LogOut size={16} /> Logout
          </button>
        </nav>
      )}
    </header>
  )
}
