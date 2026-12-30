import { useEffect, useState } from 'react'
import { apiRequest } from '../api'

const emptyForm = { title: '', address: '', city: '', rent_amount: '', status: 'vacant' }

export default function Properties() {
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  async function loadProperties() {
    try {
      const data = await apiRequest('/properties')
      setProperties(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { loadProperties() }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const payload = { ...form, rent_amount: Number(form.rent_amount) }

    try {
      if (editingId) {
        await apiRequest(`/properties/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        await apiRequest('/properties', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }
      setForm(emptyForm)
      setEditingId(null)
      loadProperties()
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(property) {
    setEditingId(property.id)
    setForm({
      title: property.title,
      address: property.address,
      city: property.city,
      rent_amount: property.rent_amount,
      status: property.status,
    })
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this property? Tenants and payments will also delete.')) return
    await apiRequest(`/properties/${id}`, { method: 'DELETE' })
    loadProperties()
  }

  return (
    <main className="page">
      <h1>Properties</h1>
      {error && <p className="error">{error}</p>}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <input name="address" placeholder="Address" value={form.address} onChange={handleChange} required />
        <input name="city" placeholder="City" value={form.city} onChange={handleChange} required />
        <input name="rent_amount" type="number" placeholder="Rent amount" value={form.rent_amount} onChange={handleChange} required />
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="vacant">Vacant</option>
          <option value="occupied">Occupied</option>
        </select>
        <button className="btn btn-primary">{editingId ? 'Update Property' : 'Add Property'}</button>
        {editingId && (
          <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(emptyForm) }}>
            Cancel Edit
          </button>
        )}
      </form>

      <section className="list-grid">
        {properties.map((property) => (
          <article className="card" key={property.id}>
            <h2>{property.title}</h2>
            <p>{property.address}, {property.city}</p>
            <p><strong>₦{Number(property.rent_amount).toLocaleString()}</strong></p>
            <p><span className="badge">{property.status}</span></p>
            <p>Tenants: {property.tenant_count} | Collected: ₦{Number(property.total_collected).toLocaleString()}</p>
            <div className="actions">
              <button className="btn btn-primary" onClick={() => startEdit(property)}>Edit</button>
              <button className="btn btn-danger" onClick={() => handleDelete(property.id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}