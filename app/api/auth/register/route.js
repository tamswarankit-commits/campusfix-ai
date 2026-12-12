import { getDb } from "@/lib/db";
import { hashPassword, setSessionCookie, publicUser } from "@/lib/auth";
import { ok, fail, handler, readJson, clean } from "@/lib/api";

// POST /api/auth/register  -> create a student account and log in
export const POST = handler(
  async (req) => {
    const body = await readJson(req);
    const name = clean(body.name, 80);
    const email = clean(body.email, 120).toLowerCase();
    const password = String(body.password || "");
    const studentId = clean(body.studentId, 30).toUpperCase();
    const branch = clean(body.branch, 60);
    const phone = clean(body.phone, 15);

    if (name.length < 2) return fail("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email address.");
    if (password.length < 6) return fail("Password must be at least 6 characters.");
    if (password.length > 72) return fail("Password is too long (max 72 characters).");
    if (!studentId) return fail("Please enter your student / roll number.");
    if (phone && !/^[0-9+\-\s]{7,15}$/.test(phone)) return fail("Please enter a valid phone number.");

    const db = await getDb();
    if (await db.getUserByEmail(email)) return fail("An account with this email already exists.", 409);

    let user;
    try {
      user = await db.createUser({ name, email, passwordHash: await hashPassword(password), role: "student", studentId, branch, phone });
    } catch (err) {
      // Two sign-ups with the same email at the same moment.
      if (err.code === "23505") return fail("An account with this email already exists.", 409);
      throw err;
    }
    const res = ok({ user: publicUser(user) }, 201);
    return setSessionCookie(res, user);
  },
  { auth: false }
);
