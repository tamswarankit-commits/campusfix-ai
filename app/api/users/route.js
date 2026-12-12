import { getDb } from "@/lib/db";
import { publicUser } from "@/lib/auth";
import { ok, handler } from "@/lib/api";

// GET /api/users  (admin)  -> all registered users with complaint counts
export const GET = handler(
  async () => {
    const db = await getDb();
    return ok({ users: (await db.listUsers()).map(publicUser) });
  },
  { role: "admin" }
);
