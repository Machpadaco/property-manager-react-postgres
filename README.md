# Property Manager

Full-stack property management app built with React, Express and PostgreSQL.

Landlords can register, manage properties, tenants and rent payments, and view dashboard totals calculated with SQL joins and aggregates.

## Live Demo

https://property-manager-react-postgres.onrender.com

Register a new account to try the app.

## Tech Stack

- Frontend: React, Vite, React Router, Lucide React
- Backend: Node.js, Express, JWT cookie authentication, bcryptjs
- Database: PostgreSQL on Neon, raw SQL with `pg` driver, no ORM
- SQL used: foreign keys, JOIN, LEFT JOIN, GROUP BY, COUNT, SUM, COALESCE, CASE WHEN, parameterized queries

## Features

- Register, login, logout, protected routes
- Properties CRUD with tenant count and total collected per property
- Tenants CRUD linked to properties
- Payments recording linked to tenants
- Dashboard totals: properties, occupied, vacant, tenants, total collected
- Ownership isolation: each landlord only sees their own data

## Database Schema

`users -> properties -> tenants -> payments`

Schema file: `backend/db/schema.sql`

## Local Setup

Frontend and backend dependencies:

```bash
npm install
cd backend
npm install
cd ..