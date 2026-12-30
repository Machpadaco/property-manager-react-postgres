import { useEffect, useState } from 'react'
import { apiRequest } from '../api'

const emptyForm = { tenant_id: '', amount: '', payment_date: '', method: 'transfer', note: '' }

export default function Payments() {
  const [payments, setPayments] = useState([])
  const [tenants, setTenants] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  async function loadData() {
    try {
      const [paymentData, tenantData] = await Promise.all([
        apiRequest('/payments'),
        apiRequest('/tenants'),
      ])
      setPayments(paymentData)
      setTenants(tenantData)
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
      await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          tenant_id: Number(form.tenant_id),
          amount: Number(form.amount),
          payment_date: form.payment_date || undefined,
        }),
      })
      setForm(emptyForm)
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this payment?')) return
    await apiRequest(`/payments/${id}`, { method: 'DELETE' })
    loadData()
  }

  return (
    <main className="page">
      <h1>Payments</h1>
      {error && <p className="error">{error}</p>}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <select name="tenant_id" value={form.tenant_id} onChange={handleChange} required>
          <option value="">Select tenant</option>
          {tenants.map((tenant) => (
            <option key={tenant.id} value={tenant.id}>
              {tenant.full_name} - {tenant.property_title}
            </option>
          ))}
        </select>
        <input name="amount" type="number" placeholder="Amount" value={form.amount} onChange={handleChange} required />
        <input name="payment_date" type="date" value={form.payment_date} onChange={handleChange} />
        <select name="method" value={form.method} onChange={handleChange}>
          <option value="transfer">Transfer</option>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
        </select>
        <input name="note" placeholder="Note" value={form.note} onChange={handleChange} />
        <button className="btn btn-primary">Record Payment</button>
      </form>

      <section className="list-grid">
        {payments.map((payment) => (
          <article className="card" key={payment.id}>
            <h2>₦{Number(payment.amount).toLocaleString()}</h2>
            <p>{payment.tenant_name} | {payment.property_title}</p>
            <p>{payment.method} | {new Date(payment.payment_date).toLocaleDateString()}</p>
            <p>{payment.note}</p>
            <div className="actions">
              <button className="btn btn-danger" onClick={() => handleDelete(payment.id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}