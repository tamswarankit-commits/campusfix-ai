import { getDb } from "@/lib/db";
import { verifyPassword, setSessionCookie, publicUser } from "@/lib/auth";
import { ok, fail, handler, readJson, clean } from "@/lib/api";

// POST /api/auth/login  -> check email + password, set session cookie
export const POST = handler(
  async (req) => {
    const body = await readJson(req);
    const email = clean(body.email, 120).toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) return fail("Email and password are required.");

    const db = await getDb();
    const user = await db.getUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return fail("Invalid email or password.", 401);
    }
    return setSessionCookie(ok({ user: publicUser(user) }), user);
  },
  { auth: false }
);
