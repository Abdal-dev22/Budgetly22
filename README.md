# Budgetly — Personal Finance Tracker

Stack: **React (Vite)** frontend, **Node.js + Express** backend, **MongoDB** database (Mongoose).

Based on the Budgetly SoaML design document (Roll No 26) and the Figma dark UI
(Executive Dashboard, Transaction Ledger, Budget Planning, Design System).

> Design doc mentions Supabase Auth / PostgreSQL / RLS. As requested, this build replaces them:
> Supabase Auth -> JWT auth (Express), PostgreSQL -> MongoDB, RLS -> every query filtered by the logged-in `user`.

## Prerequisites
- Node.js 18+  (check: `node -v`)
- MongoDB running locally (Community Server) **or** a free MongoDB Atlas connection string

## How to run

### 1) Backend
```bash
cd backend
npm install
# .env is already included (edit if needed):
#   MONGO_URI=mongodb://127.0.0.1:27017/budgetly
npm run dev          # API on http://localhost:5000
```
You should see: `MongoDB connected` and `Budgetly API running on http://localhost:5000`.

### 2) Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev          # App on http://localhost:5173
```
Open http://localhost:5173, click **Create account**, then start adding transactions.

## Features (per SoaML service groups)
| Service group | Implemented |
|---|---|
| Authentication | Register, login, logout, password reset (demo token shown on screen) |
| Transaction Service | Create / edit / delete / list, filter by type, category, dates, search note, pagination |
| Budget & Category | Custom categories, monthly limit per expense category, 80% warning, over-budget state |
| Monthly Reporting | Income, expenses, balance, category donut, 6-month cashflow bars |
| Data Export | CSV export, delete account + all data (with confirmation) |

## Contract rules enforced (backend)
- Amount positive, max 2 decimals (stored as integer cents, no float errors)
- Category type must match transaction type
- One budget per user + expense category + month (unique index)
- Every record has `user`; users can only access their own rows
- Destructive actions ask for confirmation in the UI

## API quick reference (all except /auth/* need `Authorization: Bearer <token>`)
- `POST /api/auth/register | login | forgot | reset`, `GET/PATCH /api/auth/me`, `DELETE /api/auth/account`
- `GET/POST/DELETE /api/categories`
- `GET/POST/PUT/DELETE /api/transactions`
- `GET/PUT/DELETE /api/budgets`
- `GET /api/reports/summary?month=YYYY-MM`, `GET /api/reports/trend`
- `GET /api/export/csv`

## Folder structure
```
budgetly/
  backend/   server.js, src/{models,routes,middleware}
  frontend/  src/{pages,api.js,auth.jsx,App.jsx,styles.css}
```
