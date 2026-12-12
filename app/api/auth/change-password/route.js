import { getDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { ok, fail, handler, readJson } from "@/lib/api";

// POST /api/auth/change-password  -> any logged-in user changes their own password
export const POST = handler(async (req, { session }) => {
  const body = await readJson(req);
  const current = String(body.currentPassword || "");
  const next = String(body.newPassword || "");
  if (next.length < 6) return fail("New password must be at least 6 characters.");
  if (next.length > 72) return fail("New password is too long (max 72 characters).");
  if (next === current) return fail("New password must be different from the current one.");

  const db = await getDb();
  const user = await db.getUserById(session.id);
  if (!user || !(await verifyPassword(current, user.passwordHash))) return fail("Current password is incorrect.", 401);
  await db.updatePassword(user.id, await hashPassword(next));
  return ok({ changed: true });
});
