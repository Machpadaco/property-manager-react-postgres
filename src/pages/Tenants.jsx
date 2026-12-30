import { useEffect, useState } from 'react'
import { apiRequest } from '../api'

const emptyForm = { property_id: '', full_name: '', email: '', phone: '', move_in_date: '' }

export default function Tenants() {
  const [tenants, setTenants] = useState([])
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  async function loadData() {
    try {
      const [tenantData, propertyData] = await Promise.all([
        apiRequest('/tenants'),
        apiRequest('/properties'),
      ])
      setTenants(tenantData)
      setProperties(propertyData)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { loadData() }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    try {
      if (editingId) {
        await apiRequest(`/tenants/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        })
      } else {
        await apiRequest('/tenants', {
          method: 'POST',
          body: JSON.stringify({ ...form, property_id: Number(form.property_id) }),
        })
      }
      setForm(emptyForm)
      setEditingId(null)
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(tenant) {
    setEditingId(tenant.id)
    setForm({
      property_id: tenant.property_id,
      full_name: tenant.full_name,
      email: tenant.email || '',
      phone: tenant.phone || '',
      move_in_date: tenant.move_in_date ? tenant.move_in_date.slice(0, 10) : '',
    })
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this tenant? Payments will also delete.')) return
    await apiRequest(`/tenants/${id}`, { method: 'DELETE' })
    loadData()
  }

  return (
    <main className="page">
      <h1>Tenants</h1>
      {error && <p className="error">{error}</p>}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <select name="property_id" value={form.property_id} onChange={handleChange} required disabled={!!editingId}>
          <option value="">Select property</option>
          {properties.map((property) => (
            <option key={property.id} value={property.id}>
              {property.title} - {property.city}
            </option>
          ))}
        </select>
        <input name="full_name" placeholder="Full name" value={form.full_name} onChange={handleChange} required />
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
        <input name="move_in_date" type="date" value={form.move_in_date} onChange={handleChange} />
        <button className="btn btn-primary">{editingId ? 'Update Tenant' : 'Add Tenant'}</button>
        {editingId && (
          <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(emptyForm) }}>
            Cancel Edit
          </button>
        )}
      </form>

      <section className="list-grid">
        {tenants.map((tenant) => (
          <article className="card" key={tenant.id}>
            <h2>{tenant.full_name}</h2>
            <p>{tenant.property_title}, {tenant.city}</p>
            <p>{tenant.email} | {tenant.phone}</p>
            <p>Total paid: <strong>₦{Number(tenant.total_paid).toLocaleString()}</strong></p>
            <div className="actions">
              <button className="btn btn-primary" onClick={() => startEdit(tenant)}>Edit</button>
              <button className="btn btn-danger" onClick={() => handleDelete(tenant.id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}