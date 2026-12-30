const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const { testConnection } = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const propertyRoutes = require('./routes/propertyRoutes')
const tenantRoutes = require('./routes/tenantRoutes')
const paymentRoutes = require('./routes/paymentRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')

const app = express()
const PORT = process.env.PORT || 5000

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
)
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Property Manager backend is running',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/properties', propertyRoutes)
app.use('/api/tenants', tenantRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/dashboard', dashboardRoutes)

if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '..', 'dist')
  app.use(express.static(distPath))

  app.use((req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ message: 'API route not found' })
    }
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

async function startServer() {
  try {
    await testConnection()

    app.listen(PORT, () => {
      console.log('Backend running on http://localhost:' + PORT)
    })
  } catch (error) {
    console.error('PostgreSQL connection failed:', error.message)
    process.exit(1)
  }
}

startServer()