# Event Registration & Evaluation System
### Web-based event registration, attendance and feedback management

A complete event registration and feedback management system that any school, organization or company can use. It covers the whole event lifecycle: creation, administrative approval, participant registration, attendance check-in, a dynamic evaluation survey, and statistical reports with charts.

The product name shown in the app defaults to **Event Portal**. Set `VITE_APP_NAME` and `VITE_ORG_NAME` in `.env` to show your own names.

---

## 1. System Architecture & Features

### System Roles & Workflows
- **Administrator**:
  - Secure role-based authentication with bcrypt password hashing.
  - Approve or reject event proposals submitted by organizers (with reason for rejection).
  - Open or close events for evaluation (`is_active`).
  - Manage users (participants, organizers, administrators), including password resets.
  - Dynamic survey section and question management.
  - Dashboard metrics and reports with pie/donut and bar charts, CSV export and printable reports.
- **Event Organizer**:
  - Propose and create events (capacity, registration deadline, venue, schedule, department).
  - Real-time registration roster and one-click attendance (`Mark Present` / `Mark Absent`).
  - Feedback charts and section-by-section rating analytics for their own events.
- **Student / Participant**:
  - Browse approved events and register (capacity limits and deadlines enforced; no duplicates).
  - Track registrations and attendance.
  - Submit the evaluation survey (only after attendance is confirmed; anonymous in reports; one per event).

### Built-in help
- **Getting started guide**: a step-by-step walkthrough for each role opens on a user's first sign-in. Each step says what to click and has an "Open this page" button; the matching sidebar item pulses. Reopen it from the Help button (?) in the top bar or the profile menu.
- **FAQ on every page**: questions and answers for the current page appear at the bottom; the start page has its own FAQ.
- All help text lives in `src/help/helpContent.ts` and can be edited without touching the components.

### Evaluation Survey & Scale
New installations start with a default 4-section survey (Venue, Speaker, Food, Coordination; 5 questions each) that administrators can change in Survey Management.

**Rating Scale & Interpretations**:
- `1` – Very Poor (1.00–1.49: Very Unsatisfactory)
- `2` – Poor (1.50–2.99: Unsatisfactory)
- `3` – Fair (3.00–3.99: Satisfactory)
- `4` – Good (4.00–4.49: Very Satisfactory)
- `5` – Excellent (4.50–5.00: Excellent)

---

## 2. Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React.
- **Backend**: Node.js + Express REST API (`server.ts`), served on the same port as the Vite dev server.
- **Database**: MySQL (or MariaDB, e.g. XAMPP) through `mysql2/promise` with parameterized queries and transactions (`server/repository.ts`).
- **Security**: bcrypt password hashing (`bcryptjs`), JSON Web Tokens (`jsonwebtoken`), and role-based access control middleware (`server/auth.ts`).

---

## 3. Local Installation & MySQL Setup

### Step 1: Clone & Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
Copy `.env.example` to `.env` and set your MySQL user/password and a long random `JWT_SECRET`:
```bash
cp .env.example .env
```

### Step 3: Start MySQL
Start MySQL (XAMPP, MySQL Workbench, or a MySQL service). You do **not** need to import anything:
on first start the server creates the `event_evaluation_system` database and tables from
`database/event_evaluation_system.sql` and creates one starter account per role (no events or other sample data).

> Upgrading from an older version? Drop the old database once so the new schema is created:
> `DROP DATABASE event_evaluation_system;`

### Step 4: Run the Application
```bash
npm run dev
```
Access the application at `http://localhost:3000`.

To erase all data and return to the clean starting state (starter accounts + default survey) at any time:
```bash
npm run db:reset
```

---

## 4. Starter Accounts

A fresh database contains one account per role and nothing else:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin` | `Admin@2026` |
| **Organizer** | `organizer` | `Organizer@2026` |
| **Student / Participant** | `student` | `Student@2026` |

Change these passwords after the first sign-in (**My Profile** / **Profile Management**). They are defined in `server/seed-data.ts`.

Creating more accounts:
- **Participants and organizers** can sign up themselves from the start page (**Sign In → Need a new account? Register here**).
- **Administrators** (and any role) are created by an administrator in **User Management → + Add User Account**. Self sign-up can never create an administrator.

Each account signs in to the pages of its own role; there is no role switching.

---

## 5. REST API Documentation

All endpoints are under `/api` and exchange JSON. After login, send the token on every request:
`Authorization: Bearer <token>`. Missing or invalid tokens return **401**; a valid token with the wrong role returns **403**.
Organizers can only manage events they created.

### Authentication & Users
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | Check bcrypt password, return JWT + user |
| POST | `/api/auth/register` | Public | Create a student or organizer account (never admin) |
| GET | `/api/auth/me` | Logged in | Current user from the token |
| PUT | `/api/users/profile` | Logged in | Update own profile/password (not role) |
| GET, POST | `/api/users` | Admin | List / create users |
| PUT | `/api/users/:id` | Admin | Update a user |
| PATCH | `/api/users/:id/status` | Admin | Activate / deactivate an account |

### Events
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/events` | Public | Approved events (`all=true` adds pending/rejected for admin, own proposals for organizers); `search`, `department` filters |
| GET | `/api/events/:id` | Public (approved) | Event details with live counts |
| POST | `/api/events` | Organizer, Admin | Organizer proposal starts **pending**; admin-created events are approved |
| PUT | `/api/events/:id` | Owner organizer, Admin | Edit descriptive fields |
| PATCH | `/api/events/:id/approval` | Admin | Approve or reject (`rejection_reason`) |
| PATCH | `/api/events/:id/status` | Owner organizer, Admin | Open/close evaluation (`is_active`) |
| DELETE | `/api/events/:id` | Owner organizer, Admin | Delete (registrations and evaluations cascade) |

### Registration & Attendance
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/events/:id/register` | Student | Register (checks approval, deadline, capacity, duplicates in a transaction) |
| GET | `/api/my-registrations` | Logged in | Own registrations with attendance and evaluation status |
| GET | `/api/events/:id/registrations` | Owner organizer, Admin | Live roster |
| PATCH | `/api/registrations/:id/attendance` | Owner organizer, Admin | `attended`, `absent`, or `registered` |
| DELETE | `/api/registrations/:id` | Student (own), Owner organizer, Admin | Cancel registration |

### Survey & Evaluation
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/survey/sections` | Logged in | 4 sections and their questions |
| POST, PUT | `/api/survey/sections[/:id]` | Admin | Manage sections |
| POST, PUT, DELETE | `/api/survey/questions[/:id]` | Admin | Manage questions |
| POST | `/api/events/:id/evaluations` | Student | Submit 1–5 ratings + optional comment; only if marked attended, once per event (transaction) |
| GET | `/api/my-evaluations` | Logged in | Own submitted evaluations |
| GET | `/api/events/:id/evaluation-report` | Owner organizer, Admin | Section and question means, interpretation, response rate, anonymous comments |

### Dashboard, Reports & System
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/admin/dashboard` | Public | System-wide totals (no personal data) |
| GET | `/api/reports/events` | Admin (all), Organizer (own) | Per-event registrations, attendance, evaluations, average rating |
| GET | `/api/reports/rankings` | Admin | Evaluated events ranked by overall mean |
| GET | `/api/reports/registrations` | Admin | Registrations and attendance by department |
| GET | `/api/reports/evaluations` | Admin | Evaluation count and average per event |
| GET | `/api/activity`, PATCH `/api/activity/seen` | Logged in | Activity log / notifications for the user's scope |
| GET | `/api/system/export-sql` | Admin | Download schema + live data as SQL |
| POST | `/api/system/reset` | Admin | Erase all data and restore the starter accounts and default survey |

---

## Contributors

- PrinceKyle333
- tochiepepito
