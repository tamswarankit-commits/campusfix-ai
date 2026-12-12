import { getDb } from "@/lib/db";
import { hashPassword, publicUser, isMainAdmin, mainAdminEmail } from "@/lib/auth";
import { ok, fail, handler, readJson, clean } from "@/lib/api";

// GET /api/admins  (any admin)  -> list of admin accounts
export const GET = handler(
  async () => {
    const db = await getDb();
    const admins = (await db.listUsers()).filter((u) => u.role === "admin");
    return ok({ admins: admins.map((u) => ({ ...publicUser(u), isMain: u.email === mainAdminEmail() })) });
  },
  { role: "admin" }
);

// POST /api/admins  (main admin only)  -> create a new admin / staff account
export const POST = handler(
  async (req, { session }) => {
    if (!isMainAdmin(session)) return fail("Only the main admin can add admin accounts.", 403);
    const body = await readJson(req);
    const name = clean(body.name, 80);
    const email = clean(body.email, 120).toLowerCase();
    const password = String(body.password || "");
    const department = clean(body.department, 60) || null;
    const phone = clean(body.phone, 15) || null;

    if (name.length < 2) return fail("Please enter the staff member's full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email address.");
    if (password.length < 6) return fail("Password must be at least 6 characters.");
    if (password.length > 72) return fail("Password is too long (max 72 characters).");
    if (phone && !/^[0-9+\-\s]{7,15}$/.test(phone)) return fail("Please enter a valid phone number.");

    const db = await getDb();
    if (await db.getUserByEmail(email)) return fail("An account with this email already exists.", 409);
    try {
      const user = await db.createUser({ name, email, passwordHash: await hashPassword(password), role: "admin", studentId: null, branch: department, phone });
      return ok({ admin: publicUser(user) }, 201);
    } catch (err) {
      if (err.code === "23505") return fail("An account with this email already exists.", 409);
      throw err;
    }
  },
  { role: "admin" }
);
