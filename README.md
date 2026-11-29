
# 🏛️ CivicLens – Smart Civic Issue Reporting & Resolution Platform

> **Tagline:** *Building Better Communities, One Report at a Time.*  
> A production-grade, full-stack civic technology web platform designed for municipal defect tracking, automated spatial duplicate detection, explainable priority scoring, and transparent resolution lifecycles.

---

## 📌 1. Project Overview

**CivicLens** is an open-source, full-stack civic technology SaaS platform built with the MERN stack (**MongoDB, Express.js, React.js with Vite, Node.js**). Designed for municipal authorities, field workers, and citizens alike, it transforms urban defect reporting into an evidence-driven, transparent, and collaborative process.

Urban issues such as **potholes, garbage accumulation, damaged streetlights, water pipeline leakages, and broken stormwater drainage** are captured with geotagged Leaflet map pins, photographic evidence, and automatic spatial duplicate detection. Municipal leaders triage incidents via real-time analytics and dispatch crews with chronological, publicly verifiable audit trails.

---

## 🗺️ 2. Platform Architecture & Page Structure

CivicLens is organized into three distinct operational domains:

```
┌──────────────────────────────────────────────────────────────────────────┐
│                           CIVICLENS WEB PLATFORM                         │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │
     ┌───────────────────────────────┼───────────────────────────────┐
     ▼                               ▼                               ▼
[ PUBLIC PORTAL ]             [ AUTHENTICATION ]            [ ROLE-BASED DASHBOARDS ]
- Landing Page (/)            - Sign In (/login)            - Citizen Dashboard (/dashboard)
- Explore Issues (/explore)   - Create Account (/register)  - Municipal Admin (/admin)
- How It Works (/how-it-works)- Verify Email (/verify-email)- Field Officer (/field)
- About Us (/about)           - Forgot Password (/forgot-..) - New Report Wizard (/report)
- Contact Us (/contact)       - Reset Password (/reset-..)  - My Reports (/my-reports)
                                                            - Report Details (/reports/:id)
                                                            - Profile & Security (/profile)
```

> **UI/UX Policy**: The homepage **never** automatically displays login or registration forms. Auth flows open cleanly via navigation actions or role selection buttons.

---

## ✨ 3. Core Features & Capabilities

### 👤 Citizen Experience
- **Interactive Leaflet & OSM Explorer**: Dynamic map interface with category-colored markers, popup previews, real-time bounding box search, and synchronised list views.
- **4-Section Geotagged Report Wizard**:
  - **A. Issue Info**: Title, Category selector, Severity rating, and in-depth description.
  - **B. Location & GIS**: Interactive Leaflet pin-drop, GPS current-location detector, and reverse geocoding via OpenStreetMap Nominatim.
  - **C. Photo Evidence**: Drag-and-drop file uploader with live preview, remove/replace controls, and 1-click evaluation image presets.
  - **D. Duplicate Check & Review**: Automated 250m spatial duplicate warning checking against active municipal tickets before submission.
- **Transparent Status Progression**: Visual 4-stage stepper:
  $$\text{Submitted} \longrightarrow \text{Verified} \longrightarrow \text{In Progress} \longrightarrow \text{Resolved}$$
- **Citizen Dashboard**: Personal metrics (Total Submitted, Pending, In Progress, Resolved), recent submissions feed, and nearby neighborhood defect map.

### 🛡️ Municipal Admin Command Center
- **Executive KPI Cards**: Real-time counters for Total Reports, Pending Verification, Verified, In Progress, Resolved, Critical Priority, and Avg Resolution Time.
- **Visual Analytics with Recharts**: Category distribution bar charts, monthly reporting line trends, and status breakdown visualizers.
- **Incident Triage Queue**: High-density table with multi-factor sorting, search, category/severity/status filtering, and explainable priority score badges.
- **Triage & Dispatch Modal**: Instant status updates, field crew reassignment, severity adjustments, and public/internal resolution notes.
- **User & Role Management**: Searchable user directory with role upgrades (`citizen` $\leftrightarrow$ `field_officer` $\leftrightarrow$ `admin`) and verification status badges.

### 👷 Field Officer Mobile Dashboard
- **On-the-Ground Work Order Feed**: Dedicated view of incidents assigned directly to the logged-in officer.
- **Fast-Action Status Modal**: Update live defect status (*Verified*, *In Progress*, *Resolved*) and append timestamped field notes directly from mobile or tablet devices.

---

## 🧠 4. Explainable Priority Scoring Engine

CivicLens computes an objective, transparent, and explainable priority score ($0 - 100$) for every submitted issue. The score is displayed with a breakdown of its contributing factors:

$$\text{Priority Score} = \text{Severity Points} + \text{Age Points} + \text{Corroboration Bonus}$$

1. **Severity Points** ($\max 60\text{ pts}$):
   - `Low`: $+15\text{ pts}$ | `Medium`: $+30\text{ pts}$ | `High`: $+45\text{ pts}$ | `Critical`: $+60\text{ pts}$
2. **Age Points** ($\max 25\text{ pts}$):
   - $0 - 1\text{ day}$: $+0\text{ pts}$ | $2 - 3\text{ days}$: $+8\text{ pts}$ | $4 - 7\text{ days}$: $+16\text{ pts}$ | $>7\text{ days}$: $+25\text{ pts}$
3. **Corroboration Bonus** ($\max 15\text{ pts}$):
   - $+5\text{ pts}$ per distinct nearby open report in the same category within $500\text{m}$ (capped at 3 reports).
4. **Normalized Score**: Always bounded between $0$ and $100$.

---

## ✉️ 5. Real SMTP Email Integration

CivicLens features a production-ready email engine built on top of **Nodemailer**.

### Security & Operational Rules
- **Time-Limited Tokens**: Email verification tokens expire after 24 hours; password reset tokens expire after 1 hour.
- **Unverified Account Gate**: Users who register cannot sign in until their email address is verified (returns HTTP `403 Forbidden` with `{ requiresVerification: true }`).
- **Resend Verification**: Users can request a fresh verification link anytime from the verification page.
- **Zero-Friction Dev Fallback**: If SMTP credentials are not configured in `.env`, the system delivers a clear development notice with the token returned in the dev payload so evaluators can test the complete token verification workflow instantly without setting up third-party credentials.
- **Branded Responsive HTML**: High-contrast, responsive civic-tech email templates for Account Verification, Welcome Onboarding, and Password Reset.

### Environment Configuration
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="CivicLens Platform" <no-reply@civiclens.org>
CLIENT_URL=http://localhost:5173
```

---

## 🔑 6. Demo Login Credentials

For instant hackathon evaluation, click any demo button on the **Sign In** page or use these pre-seeded accounts:

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Citizen Reporter** | `citizen@civiclens.org` | `Citizen@123` | Submit issues, track reports, personal dashboard |
| **Municipal Admin** | `admin@civiclens.org` | `Admin@123` | Triage queue, Recharts analytics, user management |
| **Field Officer** | `field@civiclens.org` | `Field@123` | Assigned work order queue, field updates |

---

## 🛠️ 7. Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React Icons
- **Mapping & GIS**: Leaflet 1.9, React-Leaflet, OpenStreetMap, Nominatim Geocoding API
- **Data Visualization**: Recharts (BarChart, LineChart, ResponsiveContainer)
- **Backend**: Node.js (v20+), Express.js (REST API, ES Modules)
- **Email Service**: Nodemailer with SMTP transporter & branded HTML templates
- **Database**: MongoDB (Mongoose ORM) with **2dsphere spatial index**
- **Zero-Friction Fallback**: Embedded `mongodb-memory-server` spins up automatically if local/Atlas MongoDB is not connected
- **Authentication**: JSON Web Tokens (JWT) & bcrypt password hashing (10 salt rounds)
- **File Uploads**: Multer with 5MB type/size validation and Cloudinary compatibility

---

## 🚀 8. Quick Start (Single Command Run)

### 1. Zero-Setup Startup (Backend + Frontend together)
Run this single command from the project root:

```bash
npm run dev
```

This single command starts:
- **Backend API Server**: Runs on port `5000` (`http://localhost:5000`)
- **Frontend Client**: Runs on port `5173` (`http://localhost:5173`)

### 2. Zero-Configuration Database
- If `MONGODB_URI` is not set or local MongoDB is not running, CivicLens automatically starts an embedded in-memory MongoDB database and **auto-runs the seed script**.
- 30 realistic Mumbai civic reports (potholes, water leaks, streetlights, garbage, drainage) with varied statuses and 3 demo accounts are populated immediately.
- To run tests:
```bash
npm test
```
- To manually re-seed the database:
```bash
npm run seed
```

---

## 🧪 9. Automated Verification Test Suites

CivicLens includes two automated test suites covering all backend routes, security policies, and database operations:

```bash
cd server

# 1. Full Authentication, SMTP & User Management Suite
node test-auth-suite.js

# 2. End-to-End API, Scoring & Spatial Duplicate Suite
node test-api.js
```

**Test Coverage Summary:**
1. ✅ `POST /api/auth/register` – Citizen account registration & token generation
2. ✅ `POST /api/auth/login` (Unverified) – Security check blocking unverified users
3. ✅ `POST /api/auth/verify-email` – Verification token validation & account activation
4. ✅ `POST /api/auth/login` (Verified) – JWT authentication & payload integrity
5. ✅ `POST /api/auth/forgot-password` – Password reset token generation
6. ✅ `POST /api/auth/reset-password` – Password hash replacement & immediate login
7. ✅ `GET /api/admin/users` – Admin user directory & role management
8. ✅ `GET /api/admin/field-officers` – Field officer roster retrieval
9. ✅ `POST /api/contact` – Public contact & municipal inquiry submission
10. ✅ `GET /api/health` – API readiness and uptime monitoring
11. ✅ `GET /api/reports` – Public pagination and multi-filter defect list
12. ✅ `GET /api/reports/nearby` – 2dsphere spatial duplicate query
13. ✅ `POST /api/reports` – Citizen report creation & auto-scoring engine
14. ✅ `GET /api/admin/analytics` – Aggregated metrics & resolution rate computation
15. ✅ `PATCH /api/admin/reports/:id` – Admin triage, crew assignment & status updates
16. ✅ `GET /api/reports/:id` – Public chronological timeline verification

---

## 📡 10. Key API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System uptime & database connection status |
| `POST` | `/api/auth/register` | Public | Register new user; dispatches verification email |
| `POST` | `/api/auth/verify-email` | Public | Verify account with time-limited token |
| `POST` | `/api/auth/resend-verification` | Public | Resend verification token email |
| `POST` | `/api/auth/login` | Public | Authenticate verified user & issue JWT |
| `POST` | `/api/auth/forgot-password` | Public | Request password reset email |
| `POST` | `/api/auth/reset-password` | Public | Reset password with security token |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current user profile |
| `PUT` | `/api/auth/profile` | Authenticated | Update user name and mobile number |
| `PUT` | `/api/auth/change-password` | Authenticated | Secure password rotation |
| `GET` | `/api/reports` | Public | Paginated civic reports with category/severity filters |
| `GET` | `/api/reports/nearby` | Public | GeoJSON 2dsphere spatial search for duplicate detection |
| `GET` | `/api/reports/:id` | Public | Comprehensive report details & audit timeline |
| `POST` | `/api/reports` | Citizen | Submit new report with photo evidence & geotag |
| `GET` | `/api/reports/user/my` | Citizen | Get reports submitted by current citizen |
| `GET` | `/api/admin/reports` | Admin / Field | Triage queue with filter, search & sort |
| `PATCH` | `/api/admin/reports/:id` | Admin / Field | Update status, assigned officer, severity & notes |
| `GET` | `/api/admin/analytics` | Admin | Real-time counts, category distribution & monthly stats |
| `GET` | `/api/admin/users` | Admin | Searchable user directory with role assignment |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Update user role (`citizen`, `field_officer`, `admin`) |
| `GET` | `/api/admin/field-officers` | Admin | Directory of verified field officers for ticket assignment |
| `POST` | `/api/contact` | Public | Submit inquiries or citizen feedback |

---

## 🌐 11. Production Deployment Guide

### Backend Deployment (Render / Railway)
1. Push your code to GitHub.
2. In [Render](https://render.com) or [Railway](https://railway.app), create a new **Web Service** linked to your repo with Root Directory `server`.
3. **Build Command**: `npm install`
4. **Start Command**: `node server.js`
5. **Environment Variables**:
   ```
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=<Your MongoDB Atlas connection string>
   JWT_SECRET=<Random 32-character secret>
   CLIENT_URL=<Your deployed Vercel frontend URL>
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=<Your SMTP username>
   SMTP_PASS=<Your SMTP password>
   EMAIL_FROM="CivicLens Platform" <no-reply@civiclens.org>
   ```

### Frontend Deployment (Vercel)
1. Import your GitHub repository into [Vercel](https://vercel.com).
2. Configure **Root Directory**: `client`
3. Framework Preset: **Vite**
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. **Environment Variables**:
   ```
   VITE_API_URL=https://your-backend-service.onrender.com
   ```

---

## ⚖️ 12. Disclaimer
CivicLens is built as an open civic-tech platform for hackathons and academic demonstrations. Live map tiles and reverse geocoding are provided via OpenStreetMap and Nominatim under the Open Database License.
