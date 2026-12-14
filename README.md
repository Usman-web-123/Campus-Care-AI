# CampusCare AI — Intelligent University Student Support & Department Routing System

> **ServiceNow Co-Innovation Day — Track 1: Student Triage & Routing**  
> Help students reach the right university support department quickly using multilingual AI understanding, structured ticket creation, privacy guardrails, and role-based dashboards.

---

## Key Features

- **Multilingual AI Campus Assistant**: Understands **English**, **Hindi**, and **Hinglish** (with extensible language detection) using Google Gemini (`@google/genai`), backed by a deterministic keyword/rule-based fallback classifier when `GEMINI_API_KEY` is not set.
- **Structured Classification & Confidence Guardrails**: Extracts Category, Intent, Target Department, Priority, Language, Confidence Score, and AI Summary. Requests clarification and exposes a manual department fallback if confidence is below `70%`.
- **Automatic Department Routing & Ticketing**: Generates unique Ticket IDs (`CC-YYYY-XXXX`) routed across 6 university departments (**Library**, **Finance and Fees**, **Hostel Administration**, **Examination Cell**, **Student Counselling**, **General Administration**) with chronological audit timelines.
- **Discreet Counselling Privacy Workflow**: Tickets classified as **Student Counselling** are flagged `isConfidential: true`—message bodies and comments are strictly restricted to the originating student and certified Student Counselling staff (masked for general administrators).
- **Role-Based Dashboards**:
  - **Student**: KPI metrics, Quick AI Launchpad, interactive AI Campus Assistant chat, My Tickets tracker, Department Directory, Notifications, and Profile.
  - **Department Staff**: Department-scoped ticket queue, status updates (`OPEN` → `IN_PROGRESS` → `RESOLVED` / `ESCALATED`), student replies, and misrouted ticket reassignment.
  - **Administrator**: University-wide analytics, department workload charts, language distribution, AI classification audit logs, and system health monitoring.
- **Zero-Config Local Database**: Connects to `MONGODB_URI` when configured, or automatically falls back to an in-memory MongoDB (`mongodb-memory-server`) instance with seeded departments and demo accounts.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend**: Node.js, Express.js, Mongoose ODM, MongoDB (`mongodb-memory-server` fallback), JSON Web Tokens (`jsonwebtoken`), `bcryptjs` (12 rounds), `helmet`, `cors`, `morgan`, `express-validator`, `express-rate-limit`
- **AI Engine**: `@google/genai` (`gemini-3.5-flash-lite`) + deterministic rule-based fallback classifier

---

## Prerequisites

- **Node.js** `v18+` (tested with Node `v26.13.1`)
- **npm** `v9+`
- *(Optional)* Local or MongoDB Atlas URI — **not required** for local testing because `mongodb-memory-server` starts automatically if `MONGODB_URI` is empty or unreachable.
- *(Optional)* Google Gemini API Key — **not required** for local testing because the rule-based fallback classifier runs automatically when `GEMINI_API_KEY` is empty.

---

## Local Setup & Installation

### 1. Install all dependencies (root, server, and client)

From the project root directory:

```bash
npm run install:all
```

Or install each workspace individually:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` (a default `server/.env` is already provisioned for zero-config local execution):

```bash
cp server/.env.example server/.env
```

Edit `server/.env` as needed:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=
JWT_SECRET=campuscare-ai-local-jwt-secret-2026
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

- Leave `MONGODB_URI=` blank to use the automatic in-memory MongoDB server, or set it to your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/campuscare-ai`).
- Add your `GEMINI_API_KEY=` to enable live Google Gemini classification, or leave it blank to use the built-in multilingual rule-based classifier.

### 3. Run the Application Locally (Development Mode)

Start both the Express API server (`http://localhost:5000`) and the Vite React frontend (`http://localhost:5173`) concurrently from the root folder:

```bash
npm run dev
```

Or run them in two separate terminals:

```bash
# Terminal 1 — Backend API
npm run dev:server

# Terminal 2 — Frontend Web App
npm run dev:client
```

Open **`http://localhost:5173`** in your browser.

### 4. Production Build & Preview

To build the React frontend bundle into `client/dist` and serve the full stack from Express (`http://localhost:5000`):

```bash
npm run build
npm start
```

---

## Demo Login Credentials

The database seeder automatically creates demo accounts across all roles (all use password **`Password@123`** and can also be filled with one click on `/login`):

| Role | Name | Login Identifier | Password |
| :--- | :--- | :--- | :--- |
| **Student** | Aarav Sharma | `aarav.sharma@university.edu` or `STU2026001` | `Password@123` |
| **Staff (Hostel)** | Rajesh Verma | `staff.hostel@university.edu` | `Password@123` |
| **Staff (Finance)** | Meera Nair | `staff.finance@university.edu` | `Password@123` |
| **Staff (Counselling)** | Dr. Kavita Rao | `staff.counselling@university.edu` | `Password@123` |
| **Administrator** | System Administrator | `admin@university.edu` | `Password@123` |

---

## API Endpoints Overview

- `GET /api/health` — System health, MongoDB mode, and AI engine readiness
- `POST /api/auth/register` — Register a new student account
- `POST /api/auth/login` — Authenticate with university email or Student ID
- `GET /api/auth/me` — Get authenticated user profile
- `POST /api/ai/classify` — Analyze multilingual issue and return structured JSON classification
- `GET /api/tickets` | `POST /api/tickets` — List role-scoped tickets or create a new ticket
- `GET /api/tickets/stats` — Aggregated ticket statistics
- `GET /api/tickets/:id` — Ticket detail and chronological `updates` audit trail
- `PATCH /api/tickets/:id/status` — Update status (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `ESCALATED`)
- `PATCH /api/tickets/:id/reroute` — Reassign ticket to another department
- `POST /api/tickets/:id/comments` — Append follow-up comment
- `GET /api/departments` — List all 6 supported departments with SLAs
- `GET /api/notifications` | `PATCH /api/notifications/:id/read` — Manage user notifications
