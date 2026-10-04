# RECLAIM – Campus Lost & Found Management System

RECLAIM is a full-stack campus asset recovery and lost-and-found management platform built with React, Node.js, Express, and MongoDB Atlas. It features role-based access control (RBAC), multi-database MongoDB architecture, JWT authentication, and an administrative moderation dashboard.

---

## 🏗 Architecture & Tech Stack

- **Frontend**: React.js, Vite, React Router, Lucide Icons, Vanilla CSS Design System
- **Backend**: Node.js, Express.js, JWT (jsonwebtoken), bcryptjs
- **Database**: MongoDB Atlas with Mongoose ODM
- **Databases (Multi-DB Connection via `useDb`)**:
  - `lost_found_users_db`: User accounts, student/faculty profiles, notifications
  - `lost_found_items_db`: Lost and found item listings, categories, campus locations
  - `lost_found_claims_db`: Verification claims, evidence submissions, claim statuses
  - `lost_found_matching_db`: Automated matching records between lost and found items
  - `lost_found_admin_db`: Administrator accounts, audit logs, moderation reports

---

## 📁 Repository Structure

```
LOST-FOUND/
│
├── backend/
│   ├── config/             # Multi-DB connection & admin seeding
│   ├── controllers/        # Auth, item, claim, match, user & admin controllers
│   ├── middleware/         # JWT verification & role authorization (requireAdmin)
│   ├── models/             # Mongoose schemas for all 5 databases
│   ├── routes/             # Express API endpoints
│   ├── seed/               # Database seeding utilities
│   ├── .env.example        # Environment variable template
│   ├── .gitignore          # Backend ignore rules
│   ├── package.json
│   ├── package-lock.json
│   └── server.js           # Server entry point
│
├── frontend/
│   ├── public/             # Static public assets
│   ├── src/                # React components, pages, contexts, & services
│   ├── .env.example        # Frontend API URL template
│   ├── .gitignore          # Frontend ignore rules
│   ├── .oxlintrc.json      # Linter configuration
│   ├── index.html          # HTML entry point
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   └── vite.config.js      # Vite build configuration
│
├── .gitignore              # Root gitignore
└── README.md               # Project documentation
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**
- **MongoDB Atlas** cluster connection URI

---

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and provide your MongoDB connection string and JWT secret:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_secure_jwt_secret_key
   ```

4. Start the backend server:
   ```bash
   # Development mode with nodemon
   npm run dev

   # Or standard production start
   npm start
   ```
   The backend will start on `http://localhost:5000`.

---

### 3. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Verify the backend API endpoint:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:5173`.

---

## 🔐 Authentication & Roles

- **Single Sign-On / Login**:
  - Unified login endpoint (`POST /api/auth/login`) dynamically detects whether credentials belong to an administrator or standard student/faculty user from MongoDB.
  - Automatically redirects users:
    - **Administrator** (`role: admin`) ➔ `/admin`
    - **Campus User** (`role: user`) ➔ `/dashboard`

- **Role-Based Protection**:
  - JWT tokens securely carry user identity and roles.
  - Normal users attempting to access `/admin/*` routes are rejected with `403 Forbidden` and redirected to `/dashboard`.
  - Unauthenticated visitors are routed to `/login`.

---

## 🛡 Security Best Practices

- All passwords are encrypted using `bcryptjs` with salt rounds before database persistence.
- Zero credentials or connection strings are tracked by Git.
- MongoDB Atlas connection strings are restricted strictly to backend environment variables.
- Passwords and secret hashes are stripped from all API responses.
