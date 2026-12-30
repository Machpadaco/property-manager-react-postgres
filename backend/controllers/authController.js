const bcrypt = require('bcryptjs')
const { pool } = require('../config/db')
const generateToken = require('../utils/generateToken')

async function registerUser(req, res) {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' })
  }

  try {
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    )

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email.toLowerCase(), hashedPassword]
    )

    const user = result.rows[0]
    generateToken(res, user.id)
    res.status(201).json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

async function loginUser(req, res) {
  const { email, password } = req.body

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    )

    const user = result.rows[0]

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    generateToken(res, user.id)
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      created_at: user.created_at,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

function logoutUser(req, res) {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  })
  res.json({ message: 'Logged out' })
}

function getMe(req, res) {
  res.json(req.user)
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
}