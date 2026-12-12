# AI_HELP.md – Context for an AI assistant (ChatGPT, Gemini, Claude, Copilot…)

> **Student:** If you get stuck, start a new chat with your AI assistant, upload this file
> (and `docs/DEPLOYMENT_GUIDE.md`), and paste:
>
> *"I am deploying my college project CampusFix AI. Read AI_HELP.md and DEPLOYMENT_GUIDE.md fully.
> Follow the rules in AI_HELP.md strictly. Guide me one step at a time and wait for my reply after each step.
> My current problem / step is: ______"*
>
> Paste the exact error text or a screenshot whenever something fails.

---

## Instructions for the AI assistant

You are helping a college student deploy a **finished, already-tested** project. The code works: the build passes, 6 unit tests and 44 end-to-end API tests pass on PostgreSQL and in demo mode. Your job is **only** to help with accounts, uploading and deployment settings, one step at a time, in simple language.

### Rules (follow strictly)
1. **Do not change the application code** unless an error message clearly points to a file. Never rewrite the project, never switch frameworks, never add Prisma, Drizzle, Supabase, MongoDB, Firebase, Docker or a separate backend server. None are needed.
2. **Do not rename environment variables.** The app reads exactly: `DATABASE_URL` (or `POSTGRES_URL`), `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `GEMINI_API_KEY`, `GEMINI_MODEL`.
3. When connecting the Neon database in Vercel, the **prefix field must stay empty**, so the variable is exactly `DATABASE_URL`.
4. **No SQL or migrations need to be run.** Tables and demo data are created automatically on the first request.
5. Never ask the student to put secrets/API keys in code or on GitHub. Only in Vercel → Settings → Environment Variables.
6. Never upload `node_modules`, `.next` or `.env.local` to GitHub.
7. If a Vercel/Neon/GitHub screen looks different from the guide, help find the equivalent option. Do not invent a different architecture.
8. After **any** change to environment variables, the student must **Redeploy** (Deployments → ⋯ → Redeploy).

---

## Project facts

| Item | Value |
|---|---|
| Name | CampusFix AI – AI-Powered Smart Campus Issue Reporting and Resolution System |
| Student | Swarankit Sandeep Tamgade (BT240108DS) |
| Framework | Next.js 16 (App Router), React 19, JavaScript (no TypeScript), Tailwind CSS 3 |
| Backend | Next.js API route handlers in `app/api/*` (no separate server) |
| Database | PostgreSQL via `pg` driver. Hosted on **Neon**, connected through **Vercel → Storage**. Falls back to an in-memory demo DB if `DATABASE_URL` is missing |
| Auth | bcryptjs password hashes + JWT (`jose`) in an httpOnly cookie `campusfix_session` |
| AI | Built-in Naive Bayes classifier (`lib/ai/`), no key needed. Optional Google Gemini if `GEMINI_API_KEY` is set (falls back automatically) |
| Node version | 20.9 or newer (Vercel default is fine) |
| Hosting | Vercel (Hobby/free). Framework preset **Next.js**, default build settings, root directory = repository root |
| Files | ~79 files (under GitHub's 100-files-per-browser-upload limit) |
| Package manager | npm (`package-lock.json` included) |

### Environment variables on Vercel

| Key | Value | Required |
|---|---|---|
| `JWT_SECRET` | any long random string | Yes |
| `ADMIN_EMAIL` | `admin@campusfix.edu` | Yes (used only on first database start) |
| `ADMIN_PASSWORD` | `Admin@123` | Yes (used only on first database start) |
| `DATABASE_URL` | added **automatically** by the Neon integration | Yes (after Step 6) |
| `GEMINI_API_KEY` | from https://aistudio.google.com/apikey | Optional |

### Demo accounts
- Admin: `admin@campusfix.edu` / `Admin@123`
- Student: `student@campusfix.edu` / `Student@123`

---

## Deployment steps (summary, full details in docs/DEPLOYMENT_GUIDE.md)

1. Unzip `campusfix-ai.zip`. (Optional: `npm install` then `npm run dev`, open http://localhost:3000.)
2. Create a GitHub account at https://github.com/signup.
3. New repository `campusfix-ai` (Public, **no** README). Click "uploading an existing file", drag **the contents** of the `campusfix-ai` folder (not the folder itself, and not `node_modules`/`.next`), then Commit. `package.json` must be at the **top level** of the repository.
4. Sign up at https://vercel.com/signup → Hobby → Continue with GitHub.
5. Vercel → Add New → Project → Import `campusfix-ai` → add `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` → Deploy.
6. Project → **Storage** → Create Database → **Neon** → Free plan → region **Washington, D.C. (iad1) / US East** → Connect to the project (all environments, **no prefix**) → Deployments → ⋯ → **Redeploy**.
7. Open `https://<project>.vercel.app/api/health`. Expected:
   `{"status":"ok","database":"PostgreSQL (connected)", ...}`
8. Test: login as student, raise a complaint, login as admin, change status. Optional automated check from the project folder:
   `BASE_URL=https://<project>.vercel.app npm run test:api` → expect `44 passed, 0 failed`.

---

## Expected results (so you know it is working)

- Home page shows "Report campus issues. Let AI route them to the right team." and an "About this project" table with the student's name.
- `/login` has buttons "Fill student login" and "Fill admin login".
- Student dashboard: stats cards + "My complaints". Raise Complaint page shows a live "AI Analysis" panel while typing.
- Admin: Overview, Manage Complaints, Analytics & AI, Students pages with charts.
- Sidebar bottom shows "Database: PostgreSQL" when the database is connected ("Demo (in-memory)" means it is not connected yet).

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Vercel: "No Next.js version detected" / build can't find package.json | Files were uploaded inside an extra folder | Re-upload the *contents*, or Vercel → Settings → General → Root Directory = that folder |
| `/api/health` says "In-memory demo database" | `DATABASE_URL` missing, has a prefix, or no redeploy | Check Settings → Environment Variables for exactly `DATABASE_URL`; Redeploy |
| `/api/health` shows `"status":"error"` | Database still creating, or wrong connection string | Wait 1 minute and refresh; check Vercel → Logs |
| Admin login fails | Admin is created only on the **first** database start, using the ADMIN_* values at that time | Use those values (default `admin@campusfix.edu` / `Admin@123`) |
| Logged out after redeploy | `JWT_SECRET` changed or database reset | Log in again (normal) |
| Pages slow (2–3 s) | Database region far from function region | Vercel → Settings → Functions → Function Region = same as the database → Redeploy |
| GitHub "too many files" | `node_modules` or `.next` included | Remove them; the real project is ~79 files |
| GitHub Actions red ❌ | CI only; website still works | Open the failed run to read the step's error |
| Gemini not used (panel says "Naive Bayes") | Key missing/wrong or no redeploy | Check `GEMINI_API_KEY`, Redeploy. The app works without it |

---

## Where things are in the code (only if an error points there)

- Pages: `app/` (landing `app/page.js`, student `app/dashboard`, admin `app/admin`, details `app/complaints/[id]`)
- API: `app/api/` (auth, complaints, ai/classify, analytics, users, health)
- AI: `lib/ai/classifier.js`, `lib/ai/naiveBayes.js`, `lib/ai/dataset.js`
- Database: `lib/db/postgres.js` (schema + auto-create), `lib/db/memory.js`, `lib/db/seed.js`
- Project details shown on the site: `lib/project.js` (add college name in `institute`)
- Docs: `README.md`, `docs/DEPLOYMENT_GUIDE.md`, `docs/API.md`, `docs/PROJECT_REPORT.md`
