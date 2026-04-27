# 🛡️ Privacy Risk Tracker

A full-stack **Dark Web Monitoring & Privacy Risk Dashboard** — a production-grade SaaS application built with **React**, **Node.js/Express**, **MySQL**, and **Sequelize ORM**.

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#0B1220` |
| Primary Gradient | `linear-gradient(135deg, #00F5A0, #00D9F5)` |
| Critical | `#FF4D4F` |
| High | `#F97316` |
| Medium | `#FACC15` |
| Low | `#22C55E` |
| Typography | Poppins (headings) + Inter (body) |

---

## 📁 Project Structure

```
privacy-risk-tracker/
├── backend/
│   ├── config/
│   │   ├── database.js        # Sequelize MySQL connection
│   │   └── seed.js            # Sample data seeder
│   ├── controllers/
│   │   ├── authController.js      # Register + Login
│   │   ├── dashboardController.js # Dashboard aggregate data
│   │   ├── leakController.js      # Leak CRUD + transaction
│   │   ├── alertController.js     # Alert management
│   │   ├── userController.js      # Profile management
│   │   └── adminController.js     # Admin operations
│   ├── middleware/
│   │   └── auth.js            # JWT auth + role guards
│   ├── models/
│   │   ├── User.js
│   │   ├── BreachDatabase.js
│   │   ├── LeakLog.js
│   │   ├── RiskScore.js
│   │   ├── Alert.js
│   │   └── index.js           # Associations
│   ├── routes/
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── leaks.js
│   │   ├── alerts.js
│   │   ├── users.js
│   │   └── admin.js
│   ├── services/
│   │   └── riskService.js     # Transaction logic (leak + risk + alert)
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── utils/
    │   │   └── api.js           # Axios service layer
    │   ├── App.js               # Full app: all pages + components
    │   └── index.js
    └── package.json
```

---

## ⚙️ Tech Stack

### Backend
- **Node.js** + **Express.js** — REST API
- **MySQL** — Relational database
- **Sequelize ORM** — Models + Associations
- **bcryptjs** — Password hashing (salt rounds: 12)
- **jsonwebtoken** — JWT auth (7d expiry)
- **Helmet** — Security headers
- **express-rate-limit** — DDoS protection

### Frontend
- **React 18** — UI framework
- **Recharts** — Charts (Area, Bar, Pie)
- **Lucide React** — Icons
- **Axios** — HTTP client with interceptors
- Pure inline CSS — Glassmorphism + Neon theme

---

## 🗃️ Database Schema

### `users`
| Column | Type | Notes |
|--------|------|-------|
| user_id | INT PK | Auto increment |
| member_id | VARCHAR UNIQUE | e.g. MEM-A1B2C3D4 |
| data_id | VARCHAR UNIQUE | e.g. DAT-A1B2C3D4 |
| name, email, phone | VARCHAR | |
| aadhaar_hash, pan | VARCHAR | Sensitive data |
| password_hash | VARCHAR | bcrypt hashed |
| role | ENUM | user / admin |
| is_active | BOOL | Soft delete |

### `breach_database`
Stores known breach sources with metadata.

### `leak_log`
Links users to breaches with data_type and severity ENUMs.

### `risk_score`
One-to-one with users. Auto-updated on each leak.

### `alerts`
Auto-generated on each leak via transaction.

---

## 🔗 API Reference

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register + create risk score |
| POST | `/api/auth/login` | Login + JWT |
| GET | `/api/auth/me` | Current user |

### Dashboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/dashboard/:user_id` | Full dashboard data |

### Leaks *(admin required for POST)*
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/leaks/add` | Add leak (transaction) |
| GET | `/api/leaks/:user_id` | Get user leaks (filterable) |
| GET | `/api/leaks/log/:log_id` | Get single leak |

### Alerts
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/alerts/:user_id` | Get alerts |
| PUT | `/api/alerts/:id/read` | Mark read |
| PUT | `/api/alerts/:id/dismiss` | Dismiss |
| PUT | `/api/alerts/read-all/:user_id` | Mark all read |

### Admin *(admin only)*
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/users` | All users |
| GET | `/api/admin/leaks` | All leaks |
| GET | `/api/admin/analytics` | System analytics |
| GET | `/api/admin/breaches` | All breach entries |
| POST | `/api/admin/breach/add` | Add new breach |
| PUT | `/api/admin/users/:id/toggle-active` | Toggle user status |

---

## ⚡ Core Transaction Logic

`POST /api/leaks/add` executes a **3-step atomic transaction**:

```
BEGIN TRANSACTION
  1. INSERT into leak_log
  2. UPDATE risk_score:
       score += severity_weight (Low:5, Med:10, High:20, Crit:40)
       risk_level recalculated (0-30:Low, 31-60:Med, 61-90:High, 91+:Critical)
  3. CREATE alert with status='Pending', type='New Leak'
     (+ optional Risk Update alert if risk level changes)
COMMIT
-- or ROLLBACK on any failure
```

---

## 🚀 Setup & Run

### 1. Database Setup
```sql
CREATE DATABASE privacy_risk_tracker;
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials

npm install
npm run dev       # Development (nodemon)
npm run seed      # Seed sample data
```

### 3. Frontend
```bash
cd frontend
npm install
npm start
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 👤 User | arjun.sharma@gmail.com | User@123 |
| ⬗ Admin | admin@privacytracker.com | Admin@123 |

---

## 📱 Pages

| Page | Description |
|------|-------------|
| 🔐 Login | Glassmorphism card, User/Admin toggle |
| 📊 Dashboard | Risk gauge, trend chart, recent leaks & alerts |
| 👤 Profile | Edit profile, stats overview |
| 🔍 Leak History | Searchable/filterable table with pagination |
| 🚨 Alerts | Notification cards with read/dismiss actions |
| 🛠️ Admin Panel | Analytics, user management, add breach/leak forms |

---

## 🔐 Security Features

- **bcrypt** password hashing (12 salt rounds)
- **JWT** authentication (7-day expiry)
- **Role-based access** (user vs admin routes)
- **Rate limiting** (200 req/15min global, 20 for auth)
- **Helmet** security headers
- **CORS** protection
- **Input validation** on all endpoints
- **Soft delete** for users (is_active flag)
