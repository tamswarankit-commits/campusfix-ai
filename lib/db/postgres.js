// PostgreSQL database adapter (works with Neon, Supabase or any Postgres).
// Tables are created automatically on first run, so no manual SQL is needed.

import pg from "pg";
import { seedUsers, seedComplaints } from "./seed.js";

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

// Reuse one pool across hot reloads / serverless invocations.
const pool =
  globalThis.__campusfixPool ||
  (globalThis.__campusfixPool = new pg.Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 20000,
    ssl: connectionString && !/localhost|127\.0\.0\.1/.test(connectionString) ? { rejectUnauthorized: false } : undefined,
  }));

// An idle connection closed by the database server must not crash the app.
if (!pool.__campusfixErrorHandler) {
  pool.on("error", (err) => console.error("[DB] idle client error:", err.message));
  pool.__campusfixErrorHandler = true;
}

const q = (text, params) => pool.query(text, params);

// Run on a given client (inside a transaction) or on the pool.
const run = (db, text, params) => (db ? db.query(text, params) : q(text, params));

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  student_id    TEXT,
  branch        TEXT,
  phone         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS complaints (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  location        TEXT NOT NULL,
  category        TEXT NOT NULL,
  ai_category     TEXT,
  ai_confidence   REAL,
  ai_source       TEXT,
  ai_summary      TEXT,
  priority        TEXT NOT NULL DEFAULT 'Medium',
  priority_reason TEXT,
  department      TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'Pending',
  duplicate_of    INTEGER REFERENCES complaints(id) ON DELETE SET NULL,
  rating          INTEGER CHECK (rating BETWEEN 1 AND 5),
  feedback        TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS complaint_updates (
  id           SERIAL PRIMARY KEY,
  complaint_id INTEGER NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  actor_name   TEXT NOT NULL,
  actor_role   TEXT NOT NULL,
  status       TEXT NOT NULL,
  note         TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_complaints_user   ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_updates_complaint ON complaint_updates(complaint_id);
`;

// ------------------------------------------------------------ row mappers
const mapUser = (r) =>
  r && {
    id: r.id,
    name: r.name,
    email: r.email,
    passwordHash: r.password_hash,
    role: r.role,
    studentId: r.student_id,
    branch: r.branch,
    phone: r.phone,
    createdAt: r.created_at,
    complaintCount: r.complaint_count !== undefined ? Number(r.complaint_count) : undefined,
  };

const mapComplaint = (r) =>
  r && {
    id: r.id,
    ticket: `CF-${String(r.id).padStart(4, "0")}`,
    userId: r.user_id,
    userName: r.user_name,
    userEmail: r.user_email,
    studentId: r.student_id,
    title: r.title,
    description: r.description,
    location: r.location,
    category: r.category,
    aiCategory: r.ai_category,
    aiConfidence: r.ai_confidence,
    aiSource: r.ai_source,
    aiSummary: r.ai_summary,
    priority: r.priority,
    priorityReason: r.priority_reason,
    department: r.department,
    status: r.status,
    duplicateOf: r.duplicate_of,
    rating: r.rating,
    feedback: r.feedback,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    resolvedAt: r.resolved_at,
  };

const mapUpdate = (r) => ({
  id: r.id,
  complaintId: r.complaint_id,
  actorName: r.actor_name,
  actorRole: r.actor_role,
  status: r.status,
  note: r.note,
  createdAt: r.created_at,
});

const COMPLAINT_SELECT = `
  SELECT c.*, u.name AS user_name, u.email AS user_email, u.student_id
  FROM complaints c JOIN users u ON u.id = c.user_id`;

// ------------------------------------------------------------ setup
export async function init() {
  // One transaction with a transaction-scoped advisory lock: only one server instance
  // creates the tables / demo data at a time. The lock releases itself at COMMIT/ROLLBACK,
  // so it also works through connection poolers such as Neon's (PgBouncer).
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL lock_timeout = '30s'");
    await client.query("SELECT pg_advisory_xact_lock(731002)");
    await client.query(SCHEMA);
    const { rows } = await client.query("SELECT COUNT(*)::int AS n FROM users");
    if (rows[0].n === 0) {
      // First run: insert demo users and complaints.
      const ids = [];
      for (const u of seedUsers()) ids.push((await createUser(u, client)).id);
      for (const c of seedComplaints(ids)) {
        const created = await insertComplaint(c, client);
        for (const up of c.updates) await addUpdate({ ...up, complaintId: created.id }, client);
      }
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// ------------------------------------------------------------ users
export async function createUser(u, db) {
  const { rows } = await run(db,
    `INSERT INTO users (name, email, password_hash, role, student_id, branch, phone)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [u.name, u.email.toLowerCase(), u.passwordHash, u.role || "student", u.studentId, u.branch, u.phone]
  );
  return mapUser(rows[0]);
}

export async function getUserByEmail(email) {
  const { rows } = await q("SELECT * FROM users WHERE email = $1", [String(email).toLowerCase()]);
  return mapUser(rows[0]) || null;
}

export async function getUserById(id) {
  const { rows } = await q("SELECT * FROM users WHERE id = $1", [id]);
  return mapUser(rows[0]) || null;
}

export async function listUsers() {
  const { rows } = await q(
    `SELECT u.*, COUNT(c.id) AS complaint_count
     FROM users u LEFT JOIN complaints c ON c.user_id = u.id
     GROUP BY u.id ORDER BY u.created_at DESC`
  );
  return rows.map(mapUser);
}

export async function updatePassword(id, passwordHash) {
  await q("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, id]);
}

// Only admin accounts can be deleted (students keep their complaint history).
export async function deleteAdmin(id) {
  const { rowCount } = await q("DELETE FROM users WHERE id = $1 AND role = 'admin'", [id]);
  return rowCount > 0;
}

// ------------------------------------------------------------ complaints
async function insertComplaint(c, db) {
  const { rows } = await run(db,
    `INSERT INTO complaints (user_id, title, description, location, category, ai_category, ai_confidence,
       ai_source, ai_summary, priority, priority_reason, department, status, duplicate_of, rating, feedback,
       created_at, updated_at, resolved_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,
       COALESCE($17, NOW()), COALESCE($18, NOW()), $19)
     RETURNING id`,
    [
      c.userId, c.title, c.description, c.location, c.category, c.aiCategory, c.aiConfidence,
      c.aiSource, c.aiSummary, c.priority, c.priorityReason, c.department, c.status || "Pending",
      c.duplicateOf || null, c.rating || null, c.feedback || null,
      c.createdAt || null, c.updatedAt || null, c.resolvedAt || null,
    ]
  );
  return { id: rows[0].id };
}

export async function createComplaint(c) {
  const { id } = await insertComplaint(c);
  return getComplaint(id);
}

export async function getComplaint(id) {
  const { rows } = await q(`${COMPLAINT_SELECT} WHERE c.id = $1`, [id]);
  return mapComplaint(rows[0]) || null;
}

export async function listComplaints(f = {}) {
  const where = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replace("?", `$${params.length}`));
  };
  if (f.userId) add("c.user_id = ?", f.userId);
  if (f.status) add("c.status = ?", f.status);
  if (f.category) add("c.category = ?", f.category);
  if (f.priority) add("c.priority = ?", f.priority);
  if (f.department) add("c.department = ?", f.department);
  if (f.q) {
    params.push(`%${f.q}%`);
    const p = `$${params.length}`;
    where.push(`(c.title ILIKE ${p} OR c.description ILIKE ${p} OR c.location ILIKE ${p} OR u.name ILIKE ${p})`);
  }
  const sql = `${COMPLAINT_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""}
               ORDER BY c.created_at DESC ${f.limit ? `LIMIT ${Number(f.limit)}` : ""}`;
  const { rows } = await q(sql, params);
  return rows.map(mapComplaint);
}

export async function updateComplaint(id, patch) {
  const columns = {
    status: "status", priority: "priority", department: "department", category: "category",
    resolvedAt: "resolved_at", rating: "rating", feedback: "feedback",
  };
  const sets = [];
  const params = [];
  for (const [key, col] of Object.entries(columns)) {
    if (patch[key] !== undefined) {
      params.push(patch[key]);
      sets.push(`${col} = $${params.length}`);
    }
  }
  if (!sets.length) return getComplaint(id);
  params.push(id);
  await q(`UPDATE complaints SET ${sets.join(", ")}, updated_at = NOW() WHERE id = $${params.length}`, params);
  return getComplaint(id);
}

// ------------------------------------------------------------ timeline
export async function addUpdate(u, db) {
  const { rows } = await run(db,
    `INSERT INTO complaint_updates (complaint_id, actor_name, actor_role, status, note, created_at)
     VALUES ($1,$2,$3,$4,$5, COALESCE($6, NOW())) RETURNING *`,
    [u.complaintId, u.actorName, u.actorRole, u.status, u.note || null, u.createdAt || null]
  );
  return mapUpdate(rows[0]);
}

export async function listUpdates(complaintId) {
  const { rows } = await q(
    "SELECT * FROM complaint_updates WHERE complaint_id = $1 ORDER BY created_at ASC, id ASC",
    [complaintId]
  );
  return rows.map(mapUpdate);
}
