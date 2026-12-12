# CampusFix AI – Project report notes

Use these points for the project report, PPT and viva.

## 1. Problem statement
Campus complaints (electrical faults, water problems, Wi-Fi, cleanliness, safety) are usually reported verbally, on paper or in WhatsApp groups. They get lost, reach the wrong department, urgent issues wait behind minor ones, and management has no data about recurring problems.

## 2. Objectives
1. Give students one online portal to report and track complaints.
2. Use AI to automatically classify complaints, set priority and route them to the right department.
3. Give the administration a dashboard to manage complaints and analytics to find recurring problems.
4. Build it end to end: frontend, backend APIs, database, AI integration, testing, GitHub and cloud deployment.

## 3. Modules
| Module | Description |
|---|---|
| Authentication | Student registration/login, admin login, show/hide password, change password, bcrypt password hashing, JWT session cookie, role-based access |
| Admin team | Main admin gives staff members admin access or removes it; only the main admin can manage the team |
| Complaint management | Submit, list, filter, view details, status timeline, admin remarks, CSV export |
| AI engine | Naive Bayes category classifier, priority detection, department routing, duplicate detection, summary, optional Gemini LLM |
| Feedback | Student rates resolved complaints |
| Analytics | Stats, charts, hotspots, department performance, SLA/overdue tracking, auto-generated insights |

## 4. How the AI works (explain in viva)

**Naive Bayes classifier** (`lib/ai/naiveBayes.js`)
1. *Pre-processing*: lower-case, remove punctuation and stop words (the, is, hai, mein…), map synonyms (pani → water, wi-fi → wifi), light stemming (leaking → leak).
2. *Training*: count how often each word appears in each category from the labelled dataset (`lib/ai/dataset.js`).
3. *Prediction*: for every category compute
   `log P(category) + Σ log P(word | category)`
   using Laplace (+1) smoothing so unseen words do not give zero probability.
4. *Confidence*: scores are converted to probabilities with softmax; a temperature makes the confidence realistic (Naive Bayes alone is over-confident).
5. Highest probability = predicted category; next two are shown as alternatives.

**Priority engine** – keyword rules: *fire, smoke, sparks, shock, injury, ragging…* → Critical; *urgent, no water, theft, exam…* → High; *suggestion, request…* → Low; otherwise a default per category.

**Duplicate detection** – Jaccard similarity = common words ÷ total unique words between the new complaint and each open complaint of the same category; ≥ 0.35 is flagged.

**Gemini LLM (optional)** – if `GEMINI_API_KEY` is set, the complaint is sent to Google Gemini with a prompt listing allowed categories and priorities; the JSON reply is validated. If the API fails, the system falls back to the built-in model, so the app never stops working.

**Evaluation** – `npm test` checks accuracy on complaints the model has never seen (currently 100% on the 10-sample test set). The admin dashboard shows live **AI accuracy** = % of complaints where the admin kept the AI's category.

## 5. SLA (resolution deadlines)
Critical 12 h · High 48 h · Medium 96 h · Low 168 h. Open complaints past the deadline show an **Overdue** badge.

## 6. Security
- Passwords stored only as bcrypt hashes
- JWT signed with a secret key, stored in an httpOnly cookie (JavaScript cannot read it)
- Role checks on every API (students cannot access admin APIs or other students' complaints)
- Input validation and length limits on all fields; parameterised SQL queries (prevents SQL injection)
- Every request re-checks that the logged-in account still exists, so old or forged tokens are rejected
- CSV export neutralises spreadsheet formulas (prevents CSV/Excel injection)
- Database connection and secrets live only in Vercel environment variables, never in the code

## 7. Testing
- **Unit tests** (`tests/classifier.test.js`): tokenizer, accuracy on unseen complaints, priority rules, duplicate detection
- **API tests** (`tests/api-smoke.js`): 44 checks – registration, duplicate email, login, wrong password, forged/expired sessions, protected routes, AI classification and priority, complaint creation, validation, invalid IDs, role permissions (students can't see others' complaints or admin APIs), status updates, timeline, one-time feedback, password change, admin team permissions (only main admin can add/remove, removed admin loses access instantly), analytics, CSV
- **CI**: GitHub Actions runs all tests and a production build on every push

## 8. Future scope
- Photo upload of the problem
- Email / WhatsApp notifications on status change
- Staff accounts for each department
- Android app using the same REST APIs
- Retrain the model automatically from admin-corrected categories

## 9. Possible viva questions
1. **Why Naive Bayes?** Fast, works well for short text, needs little data, easy to explain, runs without internet or cost.
2. **What is Laplace smoothing?** Adding 1 to every word count so a word never seen in a category doesn't make its probability zero.
3. **Why use log probabilities?** Multiplying many small probabilities underflows to 0; adding logs is numerically stable.
4. **What is JWT?** JSON Web Token – a signed token that proves who is logged in; the server verifies the signature with its secret.
5. **Why hash passwords with bcrypt?** If the database leaks, real passwords are not exposed; bcrypt is slow and salted, making cracking hard.
6. **What is a REST API?** Server endpoints using HTTP methods (GET, POST, PATCH) on resources like `/api/complaints`.
7. **What is the role of Vercel?** Cloud platform that builds the app from GitHub and hosts it; every push redeploys automatically.
8. **Where is data stored?** PostgreSQL database hosted by Neon, connected to Vercel through the `DATABASE_URL` environment variable.
9. **What happens if the AI is wrong?** Student can change the category before submitting; admin can change it later. Both AI and final category are stored, which gives the accuracy metric.
10. **How is duplicate detection done?** Jaccard similarity of word sets between complaints.
