const { pool } = require('../config/db')

async function getPayments(req, res) {
  try {
    const result = await pool.query(
      `SELECT pay.*, t.full_name AS tenant_name, p.title AS property_title
       FROM payments pay
       JOIN tenants t ON t.id = pay.tenant_id
       JOIN properties p ON p.id = t.property_id
       WHERE p.user_id = $1
       ORDER BY pay.payment_date DESC, pay.created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function createPayment(req, res) {
  const { tenant_id, amount, payment_date, method, note } = req.body

  if (!tenant_id || !amount) {
    return res.status(400).json({ message: 'tenant_id and amount are required' })
  }

  try {
    const tenant = await pool.query(
      `SELECT t.id FROM tenants t
       JOIN properties p ON p.id = t.property_id
       WHERE t.id = $1 AND p.user_id = $2`,
      [tenant_id, req.user.id]
    )

    if (tenant.rows.length === 0) {
      return res.status(404).json({ message: 'Tenant not found' })
    }

    const result = await pool.query(
      `INSERT INTO payments (tenant_id, amount, payment_date, method, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [tenant_id, amount, payment_date || new Date(), method || 'transfer', note || null]
    )
    res.status(201).json(result.rows[0])
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function deletePayment(req, res) {
  try {
    const result = await pool.query(
      `DELETE FROM payments pay
       USING tenants t, properties p
       WHERE pay.id = $1 AND pay.tenant_id = t.id
         AND t.property_id = p.id AND p.user_id = $2
       RETURNING pay.*`,
      [req.params.id, req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' })
    }

    res.json({ message: 'Payment deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { getPayments, createPayment, deletePayment }