const { pool } = require('../config/db')

async function getDashboard(req, res) {
  try {
    const result = await pool.query(
      `SELECT
        COUNT(DISTINCT p.id) AS total_properties,
        COUNT(DISTINCT CASE WHEN p.status = 'occupied' THEN p.id END) AS occupied_properties,
        COUNT(DISTINCT CASE WHEN p.status = 'vacant' THEN p.id END) AS vacant_properties,
        COUNT(DISTINCT t.id) AS total_tenants,
        COUNT(DISTINCT pay.id) AS total_payments,
        COALESCE(SUM(pay.amount), 0) AS total_collected
       FROM properties p
       LEFT JOIN tenants t ON t.property_id = p.id
       LEFT JOIN payments pay ON pay.tenant_id = t.id
       WHERE p.user_id = $1`,
      [req.user.id]
    )
    res.json(result.rows[0])
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { getDashboard }