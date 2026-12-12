// In-memory database adapter (DEMO MODE).
// Used automatically when DATABASE_URL is not set, so the project runs
// instantly on any laptop without installing a database.
// Data is lost when the server restarts. For deployment, connect Postgres.

import { seedUsers, seedComplaints } from "./seed.js";

const store =
  globalThis.__campusfixMemory ||
  (globalThis.__campusfixMemory = { users: [], complaints: [], updates: [], seq: { u: 0, c: 0, up: 0 } });

const clone = (o) => (o ? structuredClone(o) : null);
const ticket = (id) => `CF-${String(id).padStart(4, "0")}`;

function withUser(c) {
  const u = store.users.find((x) => x.id === c.userId) || {};
  return { ...clone(c), ticket: ticket(c.id), userName: u.name, userEmail: u.email, studentId: u.studentId };
}

export async function init() {
  if (store.users.length) return;
  const ids = [];
  for (const u of seedUsers()) ids.push((await createUser(u)).id);
  for (const c of seedComplaints(ids)) {
    const { updates, ...data } = c;
    const created = await createComplaint(data);
    for (const up of updates) await addUpdate({ ...up, complaintId: created.id });
  }
}

// ------------------------------------------------------------ users
export async function createUser(u) {
  if (store.users.some((x) => x.email === u.email.toLowerCase())) {
    const err = new Error("duplicate email");
    err.code = "23505"; // same code Postgres uses for unique violations
    throw err;
  }
  const user = {
    id: ++store.seq.u,
    name: u.name,
    email: u.email.toLowerCase(),
    passwordHash: u.passwordHash,
    role: u.role || "student",
    studentId: u.studentId || null,
    branch: u.branch || null,
    phone: u.phone || null,
    createdAt: new Date(),
  };
  store.users.push(user);
  return clone(user);
}

export async function getUserByEmail(email) {
  return clone(store.users.find((u) => u.email === String(email).toLowerCase()));
}

export async function getUserById(id) {
  return clone(store.users.find((u) => u.id === Number(id)));
}

export async function listUsers() {
  return store.users
    .map((u) => ({ ...clone(u), complaintCount: store.complaints.filter((c) => c.userId === u.id).length }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function updatePassword(id, passwordHash) {
  const u = store.users.find((x) => x.id === Number(id));
  if (u) u.passwordHash = passwordHash;
}

export async function deleteAdmin(id) {
  const i = store.users.findIndex((x) => x.id === Number(id) && x.role === "admin");
  if (i === -1) return false;
  store.users.splice(i, 1);
  return true;
}

// ------------------------------------------------------------ complaints
export async function createComplaint(c) {
  const now = new Date();
  const complaint = {
    id: ++store.seq.c,
    userId: c.userId,
    title: c.title,
    description: c.description,
    location: c.location,
    category: c.category,
    aiCategory: c.aiCategory,
    aiConfidence: c.aiConfidence,
    aiSource: c.aiSource,
    aiSummary: c.aiSummary,
    priority: c.priority || "Medium",
    priorityReason: c.priorityReason,
    department: c.department,
    status: c.status || "Pending",
    duplicateOf: c.duplicateOf || null,
    rating: c.rating || null,
    feedback: c.feedback || null,
    createdAt: c.createdAt || now,
    updatedAt: c.updatedAt || now,
    resolvedAt: c.resolvedAt || null,
  };
  store.complaints.push(complaint);
  return withUser(complaint);
}

export async function getComplaint(id) {
  const c = store.complaints.find((x) => x.id === Number(id));
  return c ? withUser(c) : null;
}

export async function listComplaints(f = {}) {
  const q = (f.q || "").toLowerCase();
  let list = store.complaints
    .map(withUser)
    .filter((c) => !f.userId || c.userId === Number(f.userId))
    .filter((c) => !f.status || c.status === f.status)
    .filter((c) => !f.category || c.category === f.category)
    .filter((c) => !f.priority || c.priority === f.priority)
    .filter((c) => !f.department || c.department === f.department)
    .filter((c) => !q || [c.title, c.description, c.location, c.userName].some((v) => String(v).toLowerCase().includes(q)))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (f.limit) list = list.slice(0, Number(f.limit));
  return list;
}

export async function updateComplaint(id, patch) {
  const c = store.complaints.find((x) => x.id === Number(id));
  if (!c) return null;
  for (const key of ["status", "priority", "department", "category", "resolvedAt", "rating", "feedback"]) {
    if (patch[key] !== undefined) c[key] = patch[key];
  }
  c.updatedAt = new Date();
  return withUser(c);
}

// ------------------------------------------------------------ timeline
export async function addUpdate(u) {
  const update = {
    id: ++store.seq.up,
    complaintId: Number(u.complaintId),
    actorName: u.actorName,
    actorRole: u.actorRole,
    status: u.status,
    note: u.note || null,
    createdAt: u.createdAt || new Date(),
  };
  store.updates.push(update);
  return clone(update);
}

export async function listUpdates(complaintId) {
  return store.updates
    .filter((u) => u.complaintId === Number(complaintId))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id)
    .map(clone);
}
