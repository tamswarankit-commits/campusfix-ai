// End-to-end API test (33 checks). Start the app first (npm run dev or npm start), then run:
//   npm run test:api
// To test the live Vercel site:
//   BASE_URL=https://your-app.vercel.app npm run test:api      (Mac/Linux)
//   set BASE_URL=https://your-app.vercel.app && npm run test:api (Windows CMD)

const BASE = process.env.BASE_URL || "http://localhost:3000";
const ADMIN = { email: process.env.ADMIN_EMAIL || "admin@campusfix.edu", password: process.env.ADMIN_PASSWORD || "Admin@123" };

let passed = 0;
let failed = 0;

async function call(path, { method = "GET", body, cookie } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const setCookie = res.headers.get("set-cookie");
  const type = res.headers.get("content-type") || "";
  const data = type.includes("json") ? await res.json() : await res.text();
  return { status: res.status, data, cookie: setCookie ? setCookie.split(";")[0] : null };
}

function check(name, condition, extra = "") {
  if (condition) {
    passed++;
    console.log(`  ✔ ${name}`);
  } else {
    failed++;
    console.log(`  ✘ ${name} ${extra}`);
  }
}

async function main() {
  console.log(`\nCampusFix AI – API tests against ${BASE}\n`);

  const health = await call("/api/health");
  check("health check returns ok", health.status === 200 && health.data.status === "ok", JSON.stringify(health.data));
  console.log(`    database: ${health.data.database} | ai: ${health.data.ai}`);

  // --- student registration + login
  const email = `test${Date.now()}@college.edu`;
  const reg = await call("/api/auth/register", { method: "POST", body: { name: "Test Student", email, password: "secret123", studentId: "BT99TEST01", branch: "Data Science" } });
  check("student can register", reg.status === 201 && reg.cookie, JSON.stringify(reg.data));
  const dup = await call("/api/auth/register", { method: "POST", body: { name: "Test Student", email, password: "secret123", studentId: "BT99TEST01" } });
  check("duplicate email is rejected", dup.status === 409);
  const bad = await call("/api/auth/login", { method: "POST", body: { email, password: "wrong-password" } });
  check("wrong password is rejected", bad.status === 401);
  const login = await call("/api/auth/login", { method: "POST", body: { email, password: "secret123" } });
  check("student can log in", login.status === 200 && login.cookie);
  const student = login.cookie;

  const noAuth = await call("/api/complaints");
  check("APIs are protected without login", noAuth.status === 401);

  // --- AI classification
  const ai = await call("/api/ai/classify", { method: "POST", cookie: student, body: { title: "Wifi not working", description: "Hostel wifi keeps disconnecting since morning", location: "Boys Hostel" } });
  check("AI classifies Wi-Fi complaint", ai.data.analysis?.category === "Internet & Wi-Fi", JSON.stringify(ai.data));
  const ai2 = await call("/api/ai/classify", { method: "POST", cookie: student, body: { title: "Sparks from socket", description: "Sparks and smoke coming from the socket in my room", location: "Girls Hostel" } });
  check("AI marks sparks/smoke as Critical", ai2.data.analysis?.priority === "Critical", JSON.stringify(ai2.data.analysis));

  // --- create complaint
  const create = await call("/api/complaints", { method: "POST", cookie: student, body: { title: "Tap leaking in washroom", description: "The tap in the 1st floor washroom is leaking continuously and wasting water.", location: "Academic Block, 1st floor" } });
  check("student can submit complaint", create.status === 201, JSON.stringify(create.data));
  const id = create.data.complaint?.id;
  check("complaint auto-routed to Civil & Plumbing", create.data.complaint?.department === "Civil & Plumbing");
  const invalid = await call("/api/complaints", { method: "POST", cookie: student, body: { title: "x", description: "short", location: "" } });
  check("invalid complaint is rejected", invalid.status === 400);

  const mine = await call("/api/complaints", { cookie: student });
  check("student sees only own complaints", mine.data.complaints?.length === 1);

  const forbidden = await call(`/api/complaints/${id}`, { method: "PATCH", cookie: student, body: { status: "Resolved" } });
  check("student cannot change status", forbidden.status === 403);
  const early = await call(`/api/complaints/${id}/feedback`, { method: "POST", cookie: student, body: { rating: 5 } });
  check("feedback blocked until resolved", early.status === 400);

  // --- admin
  const adminLogin = await call("/api/auth/login", { method: "POST", body: ADMIN });
  check("admin can log in", adminLogin.status === 200 && adminLogin.data.user?.role === "admin");
  const admin = adminLogin.cookie;
  const all = await call("/api/complaints", { cookie: admin });
  check("admin sees all complaints", all.data.complaints?.length > 1);
  const filtered = await call("/api/complaints?status=Pending&q=tap", { cookie: admin });
  check("admin filters + search work", filtered.data.complaints?.some((c) => c.id === id));
  const upd = await call(`/api/complaints/${id}`, { method: "PATCH", cookie: admin, body: { status: "In Progress", note: "Plumber assigned." } });
  check("admin updates status", upd.status === 200 && upd.data.complaint.status === "In Progress");
  const res = await call(`/api/complaints/${id}`, { method: "PATCH", cookie: admin, body: { status: "Resolved", note: "Tap replaced." } });
  check("admin resolves complaint", res.data.complaint?.status === "Resolved" && res.data.complaint?.resolvedAt);
  check("timeline has all updates", res.data.updates?.length === 3);

  const fb = await call(`/api/complaints/${id}/feedback`, { method: "POST", cookie: student, body: { rating: 5, feedback: "Quick fix!" } });
  check("student rates resolved complaint", fb.status === 200 && fb.data.complaint?.rating === 5);

  const again = await call(`/api/complaints/${id}/feedback`, { method: "POST", cookie: student, body: { rating: 1 } });
  check("student cannot rate twice", again.status === 400);
  const noop = await call(`/api/complaints/${id}`, { method: "PATCH", cookie: admin, body: { status: "Resolved" } });
  check("update with no real change is rejected", noop.status === 400);
  const badId = await call("/api/complaints/abc", { cookie: admin });
  check("invalid complaint id returns 404", badId.status === 404);
  const hugeId = await call("/api/complaints/99999999999", { cookie: admin });
  check("out-of-range id returns 404", hugeId.status === 404);
  const missing = await call("/api/complaints/999999", { cookie: admin });
  check("missing complaint returns 404", missing.status === 404);
  const badStatus = await call(`/api/complaints/${id}`, { method: "PATCH", cookie: admin, body: { status: "Done" } });
  check("invalid status value is rejected", badStatus.status === 400);
  const forged = await call("/api/complaints", { cookie: "campusfix_session=not-a-real-token" });
  check("forged session token is rejected", forged.status === 401);

  // Another student must not see this student's complaint
  const other = await call("/api/auth/register", { method: "POST", body: { name: "Other Student", email: `other${Date.now()}@college.edu`, password: "secret123", studentId: "BT99TEST02" } });
  const peek = await call(`/api/complaints/${id}`, { cookie: other.cookie });
  check("students cannot open others' complaints", peek.status === 403);

  const analytics = await call("/api/analytics", { cookie: admin });
  check("analytics returns stats & insights", analytics.data.stats?.total > 0 && analytics.data.insights?.length > 0);
  const studentAnalytics = await call("/api/analytics", { cookie: student });
  check("analytics is admin-only", studentAnalytics.status === 403);
  const users = await call("/api/users", { cookie: admin });
  check("admin can list users (no password hashes)", users.data.users?.length > 1 && !("passwordHash" in users.data.users[0]));
  const csv = await call("/api/complaints/export", { cookie: admin });
  check("CSV export works", typeof csv.data === "string" && csv.data.includes("Ticket"));

  console.log(`\n${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error("Could not reach the server. Is it running?", err.message);
  process.exit(1);
});
