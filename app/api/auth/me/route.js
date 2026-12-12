import { getDb } from "@/lib/db";
import { publicUser } from "@/lib/auth";
import { ok, handler } from "@/lib/api";

// GET /api/auth/me  -> the logged-in user's profile
export const GET = handler(async (req, { session }) => {
  const db = await getDb();
  return ok({ user: publicUser(await db.getUserById(session.id)) });
});
