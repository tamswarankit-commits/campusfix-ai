# CampusFix AI – Step-by-step guide: GitHub + Vercel

For: **Swarankit Sandeep Tamgade (BT240108DS)**
Goal: put the project on GitHub and make it live on the internet with Vercel, so you can open a link like `https://campusfix-ai.vercel.app` in college.

Total time: about **30–40 minutes**. Everything used here is **free**. No credit card needed.

> 🤖 **Stuck at any step?** Open ChatGPT / Gemini / Claude, upload **`AI_HELP.md`** (in the project folder) and this guide, and paste the message written at the top of `AI_HELP.md`. It tells the AI exactly how this project is built, so it guides you correctly instead of guessing.

---

## ✅ Quick checklist (tick as you go)

- [ ] **Step 0** – Unzip the project
- [ ] **Step 1** – (Optional) Run it on your laptop
- [ ] **Step 2** – Create a GitHub account
- [ ] **Step 3** – Create a repository and upload the code
- [ ] **Step 4** – Create a Vercel account (login with GitHub)
- [ ] **Step 5** – Import the project in Vercel and deploy
- [ ] **Step 6** – Add the free Neon Postgres database and redeploy
- [ ] **Step 7** – Test the live website
- [ ] **Step 8** – (Optional) Add a free Gemini AI key
- [ ] **Step 9** – Prepare for the presentation

---

## Step 0 – Unzip the project

1. Download `campusfix-ai.zip`.
2. Right-click → **Extract All** (Windows) or double-click (Mac).
3. You will get a folder **`campusfix-ai`** containing `app`, `components`, `lib`, `docs`, `tests`, `package.json`, `README.md` and others.

> ⚠️ Do **not** rename or move files inside it.

---

## Step 1 – (Optional but recommended) Run on your laptop

This lets you see the project before putting it online.

1. Install **Node.js LTS** (version 20 or newer) from https://nodejs.org (click the big green LTS button, install with default options).
2. Open the `campusfix-ai` folder.
   - **Windows:** click the address bar of the folder, type `cmd`, press Enter. A black terminal opens in that folder.
   - **Mac:** right-click the folder → *New Terminal at Folder*.
3. Type these commands one by one:
   ```bash
   npm install
   npm run dev
   ```
   `npm install` takes 1–2 minutes the first time.
4. Open **http://localhost:3000** in Chrome.
5. Click **Login** → use the **"Fill student login"** or **"Fill admin login"** buttons.
6. To stop: press `Ctrl + C` in the terminal.

> On the laptop, without a database, the app runs in **demo mode** (data resets when you stop it). That is normal.
>
> `npm install` creates a big `node_modules` folder. **Never upload `node_modules` to GitHub.** (A `.next` folder may also appear – don't upload that either.)

---

## Step 2 – Create a GitHub account

1. Go to **https://github.com/signup**
2. Enter your email (college or personal), create a password, choose a username (e.g. `swarankit-tamgade`).
3. Solve the puzzle, enter the code sent to your email.
4. Choose the **Free** plan if asked.

---

## Step 3 – Create a repository and upload the code

### 3A. Create the repository
1. Log in to GitHub. Click the **+** icon (top-right) → **New repository**.
2. **Repository name:** `campusfix-ai`
3. **Description:** `AI-Powered Smart Campus Issue Reporting and Resolution System`
4. Select **Public**.
5. Do **NOT** tick "Add a README" (we already have one).
6. Click **Create repository**.

### 3B. Upload the files (easiest way – from the browser)
1. On the new empty repository page, click the link **"uploading an existing file"**.
2. Open your `campusfix-ai` folder on the laptop, select **everything inside it** (`Ctrl + A` / `Cmd + A`) — but **not** `node_modules` or `.next` if they exist.
3. **Drag and drop** them into the GitHub upload box. Wait until all files finish uploading (folders upload with their contents).
4. At the bottom, in "Commit changes", write: `Initial commit - CampusFix AI`
5. Click **Commit changes**.
6. Check the repository page: you should see `app`, `components`, `docs`, `lib`, `tests`, `package.json`, `README.md`… and the README with screenshots shows below the file list.

> **Hidden files:** `.gitignore`, `.env.example` and the `.github` folder start with a dot.
> - **Mac:** in Finder press `Cmd + Shift + .` to show them before selecting.
> - **Windows:** in File Explorer → *View* → tick *Hidden items*.
> If they are missing the website still works; only the automatic GitHub tests (CI) won't run.

<details>
<summary><b>Alternative: upload using Git commands (if you know Git)</b></summary>

```bash
cd campusfix-ai
git init
git add .
git commit -m "Initial commit - CampusFix AI"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/campusfix-ai.git
git push -u origin main
```
</details>

---

## Step 4 – Create a Vercel account

1. Go to **https://vercel.com/signup**
2. Choose **Hobby** (free, personal projects).
3. Click **Continue with GitHub** and allow access. This links Vercel to your GitHub.

---

## Step 5 – Import the project and deploy

1. In Vercel dashboard click **Add New…** → **Project**.
2. You will see your GitHub repositories. Next to **campusfix-ai** click **Import**.
   - If it is not listed, click **Adjust GitHub App Permissions** and allow access to the `campusfix-ai` repository.
3. Vercel detects **Framework Preset: Next.js** automatically. Leave Build/Output settings as they are.
4. Open **Environment Variables** and add these (Key → Value), one by one:

   | Key | Value |
   |---|---|
   | `JWT_SECRET` | any long random text, e.g. `cfai-2026-swarankit-x7Kp93LmQz` |
   | `ADMIN_EMAIL` | `admin@campusfix.edu` |
   | `ADMIN_PASSWORD` | `Admin@123` |

5. Click **Deploy**. Wait 1–2 minutes. 🎉 You get a link like `https://campusfix-ai-xxxx.vercel.app`.

> Right now the site uses the temporary demo database. Next step adds the real database – **don't skip it**, otherwise registered students and complaints can disappear.

---

## Step 6 – Add the free Postgres database (Neon)

1. In Vercel, open your **campusfix-ai** project → click the **Storage** tab.
2. Click **Create Database** (or **Browse Marketplace**) → choose **Neon** (Serverless Postgres) → **Continue**.
3. Accept the terms and select the **Free** plan.
   - **Region:** choose **Washington, D.C., USA (iad1) / US East**. ⚠️ This is important: Vercel runs the website's server in Washington D.C. by default, so keeping the database in the same place makes every page fast. (A database in Singapore would make each page several times slower.)
   - Name it `campusfix-db` → **Create**.
4. When asked to **Connect Project**, choose `campusfix-ai` and keep **Development, Preview, Production** all ticked.
   - If there is an **"Environment Variables Prefix" / "Custom Prefix"** field, **leave it empty**.
   - Click **Connect**. This automatically adds `DATABASE_URL` (and a few other database variables) to your project. Check in *Settings → Environment Variables* that a variable named exactly **`DATABASE_URL`** exists.
5. **Redeploy** so the app picks up the database:
   - Go to the **Deployments** tab → click the **⋯** (three dots) on the latest deployment → **Redeploy** → **Redeploy**.
6. When finished, open: `https://YOUR-LINK.vercel.app/api/health`
   You should see:
   ```json
   { "status": "ok", "database": "PostgreSQL (connected)", ... }
   ```
   ✅ Tables and demo data were created automatically. Nothing else to set up.

---

## Step 7 – Test the live website

Open your Vercel link and check:

1. **Home page** loads with your name in the footer.
2. **Login → Fill student login → Login.** Student dashboard opens.
3. **Raise Complaint** → click an example (e.g. "Sparks from socket") → watch the **AI Analysis** panel fill in → **Submit**.
4. Ticket page shows the success message, AI analysis and timeline.
5. **Logout → Fill admin login → Login.** Admin Overview opens with charts.
6. Open the new complaint → change status to **In Progress**, write a remark → **Save update**.
7. Check **Analytics & AI** and **Students** pages.
8. Register a **new student** with your own details and test once more.

**Automatic API tests against the live site (optional, needs Node.js):**
```bash
# Windows (CMD)
set BASE_URL=https://YOUR-LINK.vercel.app&& npm run test:api
# Mac / Linux
BASE_URL=https://YOUR-LINK.vercel.app npm run test:api
```
It should print `44 passed, 0 failed`. (It creates one test student and complaint.)

---

## Step 8 – (Optional) Add Google Gemini AI

The project already works with its built-in Machine Learning model. Adding Gemini makes it use a Large Language Model as well (falls back to the built-in model if Gemini fails).

1. Go to **https://aistudio.google.com/apikey**, log in with Google, click **Create API key**, copy it.
2. Vercel → project → **Settings → Environment Variables** → add:
   - `GEMINI_API_KEY` = *your key*
3. **Deployments → ⋯ → Redeploy.**
4. Raise a complaint: the AI panel will show `Engine: Google Gemini (gemini-flash-latest)`.

> Never put the API key in the code or on GitHub – only in Vercel environment variables.

---

## Step 9 – Presentation preparation

- **Rename the link:** Vercel → Settings → **Domains** → edit to something like `campusfix-ai.vercel.app` (if free).
- **Add your college name:** on GitHub open `lib/project.js` → click the ✏️ pencil → fill `institute: "..."` → **Commit changes**. Vercel redeploys automatically in ~1 minute. (Same way for any later change.)
- Open the site once **before** the presentation (first load after a long idle time can take a few seconds while the free database wakes up).
- The demo complaints are dated relative to the day the database was first created (spread over the previous 4 weeks). For the nicest charts, do Step 6 within a week or two of the presentation – or simply raise a few fresh complaints on the day.
- Show in this order: Home → Register a student → Raise complaint (live AI) → Ticket timeline → Admin overview → Change status → Analytics & AI insights → GitHub repository (code, README, **Actions** tab with green ✅ tests) → Vercel dashboard.
- Read `docs/PROJECT_REPORT.md` for viva questions.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Vercel build fails | Make sure `package.json` and `package-lock.json` are in the **root** of the repository (not inside another folder). If you see a folder `campusfix-ai/campusfix-ai`, upload the *contents* of the folder, not the folder itself. Or in Vercel → Settings → General → Root Directory, set it to that folder. |
| `/api/health` says "In-memory demo database" | Database not connected or not redeployed. Check `DATABASE_URL` exists in Settings → Environment Variables, then Redeploy. |
| Login "Invalid email or password" for admin | The admin is created only the **first time** the database starts. Use the `ADMIN_EMAIL`/`ADMIN_PASSWORD` that were set at that time (default `admin@campusfix.edu` / `Admin@123`). |
| Logged out after redeploy | Normal if `JWT_SECRET` changed. Just login again. |
| GitHub upload says "too many files" | GitHub allows 100 files per upload; the project has fewer (about 75). If you see this, `node_modules` or `.next` was included by mistake – remove them and upload again. |
| `/api/health` shows `"status": "error"` | Open Vercel → project → **Logs** to see the message. Most often the database is still being created – wait a minute and refresh. |
| Pages are slow (2–3 s each) | The database region is far from the website's server region. Easiest fix: Vercel → Settings → **Functions** → *Function Region* → choose the same region as the database, then Redeploy. |
| GitHub **Actions** shows red ❌ | Open the failed run to see the step. The website on Vercel still works; the CI is only an extra check. |
| Gemini not used | Check the key name is exactly `GEMINI_API_KEY` and that you redeployed. |

> **Note for a public demo:** the login page has "Fill admin login" buttons so examiners can try it quickly. Anyone with the link could log in as admin. That is fine for a college demo; after the evaluation you can delete those buttons in `components/AuthForm.js`.
