const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const { pool } = require('../config/db')

async function initDb() {
  try {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
    await pool.query(schema)
    console.log('Tables created: users, properties, tenants, payments')
  } catch (error) {
    console.error('Schema failed:', error.message)
  } finally {
    await pool.end()
  }
}

initDb()