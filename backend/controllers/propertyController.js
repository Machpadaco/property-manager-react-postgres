const { pool } = require('../config/db')

async function getProperties(req, res) {
  try {
    const result = await pool.query(
      `SELECT p.*,
        COUNT(DISTINCT t.id) AS tenant_count,
        COALESCE(SUM(pay.amount), 0) AS total_collected
       FROM properties p
       LEFT JOIN tenants t ON t.property_id = p.id
       LEFT JOIN payments pay ON pay.tenant_id = t.id
       WHERE p.user_id = $1
       GROUP BY p.id
       ORDER BY p.created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function createProperty(req, res) {
  const { title, address, city, rent_amount, status } = req.body

  if (!title || !address || !city || rent_amount === undefined) {
    return res.status(400).json({ message: 'Title, address, city and rent_amount are required' })
  }

  try {
    const result = await pool.query(
      `INSERT INTO properties (user_id, title, address, city, rent_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, title, address, city, rent_amount, status || 'vacant']
    )
    res.status(201).json(result.rows[0])
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function updateProperty(req, res) {
  const { title, address, city, rent_amount, status } = req.body

  try {
    const result = await pool.query(
      `UPDATE properties
       SET title = $1, address = $2, city = $3, rent_amount = $4, status = $5
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [title, address, city, rent_amount, status, req.params.id, req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' })
    }

    res.json(result.rows[0])
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function deleteProperty(req, res) {
  try {
    const result = await pool.query(
      'DELETE FROM properties WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' })
    }

    res.json({ message: 'Property deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = {
  getProperties,
  createProperty,
  updateProperty,
  deleteProperty,
}