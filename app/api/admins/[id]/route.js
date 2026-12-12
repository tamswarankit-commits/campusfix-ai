import { getDb } from "@/lib/db";
import { isMainAdmin, mainAdminEmail } from "@/lib/auth";
import { ok, fail, handler, toId } from "@/lib/api";

// DELETE /api/admins/:id  (main admin only)  -> remove an admin's access
export const DELETE = handler(
  async (req, { session, params }) => {
    if (!isMainAdmin(session)) return fail("Only the main admin can remove admin accounts.", 403);
    const id = toId(params.id);
    const db = await getDb();
    const user = id ? await db.getUserById(id) : null;
    if (!user || user.role !== "admin") return fail("Admin account not found.", 404);
    if (user.email === mainAdminEmail()) return fail("The main admin account cannot be removed.");
    await db.deleteAdmin(id);
    return ok({ removed: true });
  },
  { role: "admin" }
);
