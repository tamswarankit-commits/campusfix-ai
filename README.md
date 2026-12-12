# CampusFix AI

**AI-Powered Smart Campus Issue Reporting and Resolution System**

| | |
|---|---|
| **Student** | Swarankit Sandeep Tamgade (BT240108DS) |
| **Activity** | 1. End-to-End Technology Project with AI/Automation Integration (Full Stack) |
| **Domain** | Campus Management / AI-Based Automation |

CampusFix AI lets students report campus problems (broken fan, no Wi-Fi, water leakage, unsafe areas…) in plain language. An AI engine reads each complaint, **detects its category, decides its priority, routes it to the correct department and flags duplicates**. Admins manage everything from a dashboard with live analytics and automatically generated insights.

![Home page](docs/screenshots/home.png)

---

## Features

**Student portal**
- Register / login (secure password hashing + JWT session cookie)
- Raise a complaint with **live AI analysis** while typing
- Track complaints with a status timeline (Pending → In Progress → Resolved / Rejected)
- Rate the resolution (1–5 stars) with feedback

**AI / automation**
- **Category detection** – Multinomial Naive Bayes text classifier written from scratch (`lib/ai/naiveBayes.js`), trained on 140+ campus complaints including Hinglish phrases
- **Optional LLM** – uses Google Gemini when `GEMINI_API_KEY` is set, with automatic fallback to the built-in model
- **Priority detection** – urgency keywords (fire, sparks, injury, no water, exam…) → Critical / High / Medium / Low
- **Auto-routing** – category → responsible department
- **Duplicate detection** – Jaccard text similarity against open complaints
- **Auto summary, keywords, confidence score, alternative predictions**
- **AI insights** – trending issue, hotspots, overdue (SLA) alerts, slowest department

**Admin dashboard**
- Overview cards: totals, pending, critical, overdue, avg. resolution time, AI accuracy
- Manage complaints: search + filters (status, priority, category, department), update status, re-assign department, add remarks
- Analytics: 30-day trend, category / department / priority / status charts, hotspots, department performance
- Student list, CSV export (opens in Excel)
- **Admin Team**: the main admin (from `ADMIN_EMAIL`) can give staff members admin access or remove it
- **My Account** for everyone: profile details and change password (show/hide password on every password field)

![Admin dashboard](docs/screenshots/admin-overview.png)

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS, Recharts, Lucide icons |
| Backend | Next.js API routes (REST), JWT (`jose`), `bcryptjs` |
| Database | PostgreSQL (Neon on Vercel) via `pg`; in-memory demo database when no DB is configured |
| AI / ML | Naive Bayes classifier (JavaScript), rule-based priority engine, Google Gemini API (optional) |
| Testing | Node.js test runner (unit tests), API end-to-end test script |
| DevOps | GitHub, GitHub Actions CI, Vercel |

## Architecture

```mermaid
flowchart LR
    S[Student browser] -->|HTTPS| N[Next.js app on Vercel]
    A[Admin browser] -->|HTTPS| N
    N --> API[REST API routes /api/*]
    API --> AUTH[Auth: bcrypt + JWT cookie]
    API --> AI[AI engine]
    AI --> NB[Naive Bayes model]
    AI -. optional .-> G[Google Gemini API]
    API --> DB[(PostgreSQL - Neon)]
```

**Complaint flow:** student submits → `POST /api/complaints` → AI engine predicts category, confidence, priority, department, summary → duplicate check → saved in database with a timeline entry → admin updates status → student sees timeline and rates.

## Database design

```
users                 complaints                         complaint_updates
-----                 ----------                         -----------------
id (PK)          ┌──< user_id (FK)                  ┌──< complaint_id (FK)
name             │    id (PK) ─────────────────────┘    id (PK)
email (unique)   │    title, description, location       actor_name, actor_role
password_hash    │    category, ai_category              status, note
role             │    ai_confidence, ai_source           created_at
student_id       │    ai_summary, priority
branch, phone    │    priority_reason, department
created_at ──────┘    status, duplicate_of (FK self)
                      rating, feedback
                      created_at, updated_at, resolved_at
```

Tables are created automatically on first run (`lib/db/postgres.js`), and demo data is inserted so the dashboards are not empty.

## Project structure

```
app/                    pages (Next.js App Router)
  page.js               landing page
  login/, register/     authentication pages
  dashboard/            student dashboard + raise complaint
  complaints/[id]/      complaint details + timeline (student & admin)
  admin/                overview, manage complaints, analytics, students
  api/                  REST API (auth, complaints, ai, analytics, users, health)
components/             UI components (sidebar, tables, charts, forms)
lib/
  ai/                   AI engine: dataset, Naive Bayes, classifier, constants
  db/                   database layer: postgres, in-memory, seed data
  auth.js               password hashing + sessions
  analytics.js          statistics and AI insights
tests/                  unit tests + API end-to-end tests
docs/                   deployment guide, API docs, report notes, screenshots
.github/workflows/      GitHub Actions CI
```

## Run on your computer

Requires **Node.js 20.9 or newer** (https://nodejs.org).

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a `DATABASE_URL` the app runs in **demo mode** (in-memory database, resets on restart). To use Postgres locally, copy `.env.example` to `.env.local` and fill `DATABASE_URL`.

**Demo accounts**

| Role | Email | Password |
|---|---|---|
| Admin | admin@campusfix.edu | Admin@123 |
| Student | student@campusfix.edu | Student@123 |

## Testing

```bash
npm test            # AI unit tests (accuracy, priority, duplicates)
npm run test:api    # 44 end-to-end API checks (start the app first)
```

GitHub Actions runs both automatically on every push.

## Deployment

Step-by-step guide: **[docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md)** (GitHub account → upload → Vercel → Neon database → live URL).

## More documentation

- [API reference](docs/API.md)
- [Project report notes & viva questions](docs/PROJECT_REPORT.md)
- [AI_HELP.md](AI_HELP.md) – context file to give an AI assistant if you need deployment help
