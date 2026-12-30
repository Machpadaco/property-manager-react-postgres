const { pool } = require('../config/db')

async function getTenants(req, res) {
  try {
    const result = await pool.query(
      `SELECT t.*, p.title AS property_title, p.city,
        COALESCE(SUM(pay.amount), 0) AS total_paid
       FROM tenants t
       JOIN properties p ON p.id = t.property_id
       LEFT JOIN payments pay ON pay.tenant_id = t.id
       WHERE p.user_id = $1
       GROUP BY t.id, p.title, p.city
       ORDER BY t.created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function createTenant(req, res) {
  const { property_id, full_name, email, phone, move_in_date } = req.body

  if (!property_id || !full_name) {
    return res.status(400).json({ message: 'property_id and full_name are required' })
  }

  try {
    const property = await pool.query(
      'SELECT id FROM properties WHERE id = $1 AND user_id = $2',
      [property_id, req.user.id]
    )

    if (property.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' })
    }

    const result = await pool.query(
      `INSERT INTO tenants (property_id, full_name, email, phone, move_in_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [property_id, full_name, email || null, phone || null, move_in_date || null]
    )
    res.status(201).json(result.rows[0])
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function updateTenant(req, res) {
  const { full_name, email, phone, move_in_date } = req.body

  try {
    const result = await pool.query(
      `UPDATE tenants t
       SET full_name = $1, email = $2, phone = $3, move_in_date = $4
       FROM properties p
       WHERE t.id = $5 AND t.property_id = p.id AND p.user_id = $6
       RETURNING t.*`,
      [full_name, email || null, phone || null, move_in_date || null, req.params.id, req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Tenant not found' })
    }

    res.json(result.rows[0])
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function deleteTenant(req, res) {
  try {
    const result = await pool.query(
      `DELETE FROM tenants t
       USING properties p
       WHERE t.id = $1 AND t.property_id = p.id AND p.user_id = $2
       RETURNING t.*`,
      [req.params.id, req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Tenant not found' })
    }

    res.json({ message: 'Tenant deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { getTenants, createTenant, updateTenant, deleteTenant }