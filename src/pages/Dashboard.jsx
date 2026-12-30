import { useEffect, useState } from 'react'
import { Building2, CheckCircle2, DoorOpen, Users, Wallet } from 'lucide-react'
import { apiRequest } from '../api'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/dashboard')
      .then(setStats)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <main className="page"><p className="error">{error}</p></main>
  if (!stats) return <main className="page"><p>Loading dashboard...</p></main>

  const cards = [
    { label: 'Total Properties', value: stats.total_properties, icon: Building2 },
    { label: 'Occupied', value: stats.occupied_properties, icon: CheckCircle2 },
    { label: 'Vacant', value: stats.vacant_properties, icon: DoorOpen },
    { label: 'Total Tenants', value: stats.total_tenants, icon: Users },
    { label: 'Total Collected', value: `₦${Number(stats.total_collected).toLocaleString()}`, icon: Wallet },
  ]

  return (
    <main className="page">
      <h1>Welcome, {user.name}</h1>
      <p>PostgreSQL dashboard totals from your properties, tenants and payments.</p>
      <section className="stats-grid">
        {cards.map(({ label, value, icon: Icon }) => (
          <article className="card stat-card" key={label}>
            <Icon size={28} />
            <strong>{value}</strong>
            <span>{label}</span>
          </article>
        ))}
      </section>
    </main>
  )
}